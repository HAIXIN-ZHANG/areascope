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
    await page.screenshot({ path: media + "/demo-poster.png" });
    await hold(4);
    await choose(button("Update price"), 2);
    await page
      .getByLabel("Excerpt or observation")
      .fill(
        "Hi, the owner has revised the guide for 14 Wattle Lane. Offers from $780,000 now replace the previous $775,000 guide."
      );
    await hold(5);
    await choose(page.getByRole("radio", { name: "$780,000" }), 2);
    await choose(page.getByRole("radio", { name: "This is a new guide" }), 2);
    await choose(button("Review update"), 4);
    await choose(button("Approve update"), 4);
    await expect(page.getByTestId("delta")).toHaveText("+$5,000");
    await choose(button("$785,000 corrected to $775,000, 3 Dec"), 6);
    await expect(page.locator("#history")).toContainText("$785,000");
    await expect(page.locator("#history")).toBeInViewport();
    await page.locator("h1").scrollIntoViewIfNeeded();
    await hold(2);
    await choose(button("Resolve"), 7);
    await expect(page.getByRole("dialog")).toContainText("Includes one exclusive car bay");
    await choose(button("Close"), 2);
    await choose(button("Compare"), 4);
    await page.getByLabel("Minimum beds").fill("3");
    await hold(3);
    const budget = page.getByLabel("Budget · AUD");
    await budget.pressSequentially("750000", { delay: 220 });
    await budget.press("Tab");
    await expect(page.getByText("Above budget")).toHaveCount(1);
    await hold(6);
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
