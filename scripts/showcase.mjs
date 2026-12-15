import { chromium, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { mkdir, readFile, stat } from "node:fs/promises";
import { recordDemo } from "./showcase/record.mjs";

const media = "docs/media";
const screens = "docs/screenshots";
const encode = (bytes, type = "png") =>
  "data:image/" + type + ";base64," + bytes.toString("base64");

async function capture(browser, url, phone) {
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: phone ? 3 : 2,
    isMobile: phone,
    hasTouch: phone,
    timezoneId: "Australia/Perth"
  });
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto(url);
  await page
    .getByRole("button", { name: phone ? "Open visit" : "Update price", exact: true })
    .first()
    .waitFor();
  if (!phone)
    await expect(page.getByRole("heading", { name: /14 Wattle Lane/ })).toBeInViewport({
      ratio: 1
    });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ path: screens + (phone ? "/today.png" : "/shortlist.png") });
  if (phone) {
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await page.getByRole("button", { name: "Reset demo", exact: true }).click();
    await expect(page.getByText("Demo reset")).toBeVisible();
    await page.clock.setFixedTime(new Date("2026-12-15T09:00:00+08:00"));
    await page.reload();
    const move = page.getByRole("button", { name: "Move demo visits to today" });
    await expect(move).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: screens + "/return-visit.png" });
  } else {
    await page.getByRole("button", { name: "中", exact: true }).click();
    await page.getByText("更新报价").waitFor();
    await page.screenshot({ path: screens + "/shortlist-zh.png" });
  }
  await page.close();
  return encode(png);
}

async function stills(browser, url) {
  const desktop = await capture(browser, url, false);
  const phone = await capture(browser, url, true);
  const template = await readFile("scripts/showcase/frame.html", "utf8");
  const frame = await browser.newPage({ viewport: { width: 2400, height: 1350 } });
  await frame.setContent(template.replaceAll("DESKTOP", desktop).replace("PHONE", phone));
  await frame.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
  const custom = await readFile(media + "/source/backdrop.webp").catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (custom)
    await frame.addStyleTag({
      content:
        'body:not(.share) main{background:center/cover url("' + encode(custom, "webp") + '")}'
    });
  for (const [theme, path] of [
    ["", media + "/showcase.png"],
    ["dark", media + "/showcase-dark.png"],
    ["share", "public/og.png"],
    ["share story", media + "/demo-poster.png"]
  ]) {
    if (theme === "share" && process.argv.includes("--keep-og")) continue;
    if (theme.startsWith("share")) await frame.setViewportSize({ width: 1200, height: 630 });
    await frame.evaluate((theme) => (document.body.className = theme), theme);
    await frame.screenshot({ path });
    const { size } = await stat(path);
    console.log(path, size, "bytes");
    expect(size).toBeLessThan(800000);
  }
  await frame.close();
}

for (const dir of [media, screens, "public"]) await mkdir(dir, { recursive: true });
const url = pathToFileURL("dist/AreaScope-Demo.html").href;
const browser = await chromium.launch();
try {
  if (!process.argv.includes("--video-only")) await stills(browser, url);
  if (!process.argv.includes("--stills-only")) await recordDemo(browser, url, media);
} finally {
  await browser.close();
}
