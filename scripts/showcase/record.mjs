import { expect } from "@playwright/test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function recordDemo(browser, url, media) {
  const dir = await mkdtemp(join(tmpdir(), "areascope-video-"));
  const viewport = { width: 1280, height: 800 };
  const context = await browser.newContext({
    viewport,
    timezoneId: "Australia/Perth",
    recordVideo: { dir, size: viewport }
  });
  try {
    const page = await context.newPage();
    const video = page.video();
    const button = (name) => page.getByRole("button", { name, exact: true });
    // Holds are for reading the recording. Assertions wait for the application.
    const hold = (seconds) => page.waitForTimeout(seconds * 1000);
    const choose = async (control, seconds = 3) => {
      await control.hover();
      await hold(1);
      await control.click();
      await hold(seconds);
    };
    await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
    await page.goto(url);
    await expect(page.locator(".guide")).toHaveText("$775,000");
    // Keep captions outside the actual app surface in the recording.
    await page.evaluate(() => {
      document.querySelector("#app > div").style.height = "calc(100dvh - 68px)";
      const caption = document.createElement("div");
      caption.id = "caption";
      caption.style.cssText =
        "background:#113f37;color:white;font-size:23px;font-weight:500;line-height:68px;padding:0 32px";
      document.body.prepend(caption);
    });
    const caption = (text) =>
      page.locator("#caption").evaluate((el, line) => (el.textContent = line), text);
    await caption("Did the price of 14 Wattle Lane really drop by $10,000?");
    await hold(5);
    await choose(button("$785,000 corrected to $775,000, 3 Dec"), 1);
    await expect(page.locator("#history")).toContainText("$785,000");
    await expect(page.locator("#history")).toBeInViewport();
    await caption("The original email quoted $785,000. The buyer can still check the wording.");
    await hold(5);
    await page.locator("h1").scrollIntoViewIfNeeded();
    await caption(
      "The agent corrected a mistake. The buyer recorded $775,000 without a price cut."
    );
    await hold(6);
    await caption("Does this home include a private car bay? The agent and brochure disagree.");
    await choose(button("Resolve"), 6);
    await expect(page.getByRole("dialog")).toContainText("Includes one exclusive car bay");
    await choose(button("Close"), 1);
    await caption("Ask for clarification. Only the buyer can send the message.");
    await choose(button("Ask").first(), 4);
    await choose(button("Copy draft"), 3);
    await choose(button("Mark as asked"), 1);
    await expect(page.locator('[data-question="parking-plan"]')).toContainText(
      /Conflict.*Awaiting reply/
    );
    await caption("The buyer has asked. The conflict stays open until the evidence is clear.");
    await hold(6);
    await caption("Which homes meet a three-bedroom minimum and a $750,000 budget?");
    await choose(button("Compare"), 3);
    await page.getByLabel("Minimum beds").fill("3");
    await hold(2);
    const budget = page.getByLabel("Budget · AUD");
    await budget.pressSequentially("750000", { delay: 220 });
    await budget.press("Tab");
    await expect(page.getByText("Above budget")).toHaveCount(1);
    await expect(page.getByText("Price unknown", { exact: true })).toBeVisible();
    await hold(3);
    await caption("Paperbark Road has three bedrooms. Its price is still unknown.");
    await hold(6);
    await caption("Explore three fictional homes at haixin-zhang.github.io/property-tracker/");
    await hold(4);
    await context.close();
    const path = media + "/demo.webm";
    await video.saveAs(path);
    const preview = await browser.newPage();
    try {
      await preview.goto(pathToFileURL(path).href);
      const film = preview.locator("video");
      await expect(film).toHaveJSProperty("videoWidth", viewport.width);
      await expect(film).toHaveJSProperty("videoHeight", viewport.height);
      const duration = await film.evaluate((player) => player.duration);
      console.log(path, duration, "seconds");
      expect(duration).toBeGreaterThanOrEqual(60);
      expect(duration).toBeLessThanOrEqual(90);
    } finally {
      await preview.close();
    }
  } finally {
    await context.close();
    await rm(dir, { recursive: true, force: true });
  }
}
