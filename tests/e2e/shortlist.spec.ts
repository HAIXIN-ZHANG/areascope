import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function addHome(p: Page) {
  await button(p, "Add property").click();
  await p.getByLabel("Address or nickname").fill("My first home");
  await p.getByLabel("Suburb", { exact: true }).fill("Perth");
  await p.getByLabel("Beds", { exact: true }).fill("3");
  await button(p, "Save property").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
  await expect(p.getByRole("heading", { name: "My first home", level: 1 })).toBeVisible();
}
async function saveEvidence(p: Page, quote: string) {
  await p.getByLabel("Excerpt or observation").fill(quote);
  await button(p, "Save note").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
}
async function checkDemo(p: Page) {
  await expect(p.getByRole("heading", { name: "14 Wattle Lane" })).toBeVisible();
  await button(p, "Update price").click();
  await button(p, "Try a sample agent reply").click();
  await expect(button(p, "Review update")).toBeDisabled();
  await p.getByRole("radio", { name: "$780,000" }).check();
  await p.getByRole("radio", { name: "This is a new guide" }).check();
  await button(p, "Review update").click();
  await expect(p.getByRole("dialog")).toContainText("$780,000");
  await button(p, "Approve update").click();
  await expect(p.locator(".guide")).toContainText("$780,000");
  await p.reload();
  await expect(p.locator(".guide")).toContainText("$780,000");
  await button(p, "Resolve").click();
  await expect(p.getByRole("dialog")).toContainText("no exclusive bay");
  await expect(p.getByRole("dialog")).toContainText("Includes one exclusive car bay");
  await p
    .getByLabel("Excerpt or observation")
    .fill("Written clarification for this example confirms one exclusive car bay.");
  await button(p, "Review update").click();
  await button(p, "Approve update").click();
  await expect(button(p, "Resolve")).toHaveCount(0);
  await p.getByRole("button", { name: /Evidence \(/ }).click();
  await expect(p.getByText(/Includes one exclusive car bay/)).toBeVisible();
  await button(p, "Reset").click();
  await button(p, "Reset demo").click();
  await expect(p.locator(".guide")).toContainText("$775,000");
  await expect(button(p, "Resolve")).toBeVisible();
}
test("corrected price, conflicting parking, source history, reset and comparison", async ({
  page
}) => {
  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: /14 Wattle Lane/ })).toBeInViewport({ ratio: 1 });
  await checkDemo(page);
  await button(page, "Compare").click();
  await page.getByLabel("Minimum beds").fill("3");
  await expect(page.getByText("Below minimum")).toHaveCount(1);
  await page.getByLabel("Budget · AUD").fill("750000");
  await expect(page.getByText("Above budget")).toHaveCount(1);
  await page.getByRole("table").getByRole("button", { name: "8 Paperbark Road" }).click();
  await expect(page.getByRole("heading", { name: "8 Paperbark Road" })).toBeVisible();
  await button(page, "Draft enquiry").click();
  await expect(page.getByLabel("Enquiry", { exact: true })).not.toHaveValue(/patio|drainage/);
});
test("personal shortlist, price validation, inspection, linked checks, edits and isolated demo", async ({
  page
}) => {
  await page.goto("/");
  await addHome(page);
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Offers from $810,000.");
  await page.getByLabel("Amount · AUD").fill("910000");
  await button(page, "Review update").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("must match");
  await page.getByLabel("Amount · AUD").fill("810000");
  await button(page, "Review update").click();
  await expect(page.getByRole("dialog")).toContainText("Price unknown");
  await button(page, "Approve update").click();
  await expect(page.locator(".guide")).toContainText("$810,000");
  await expect(page.getByText("Confirm the current price guide")).toHaveCount(0);
  await button(page, "Add inspection note").click();
  await saveEvidence(page, "Back fence needs a closer look.");
  await button(page, "Add check").click();
  await page.getByLabel("Question to check").fill("Is there a fence report?");
  await button(page, "Save check").click();
  await button(page, "Draft enquiry").click();
  await expect(page.getByLabel("Enquiry", { exact: true })).toHaveValue(/fence report/);
  await expect(page.getByLabel("Enquiry", { exact: true })).not.toHaveValue(/price guide|patio/);
  await button(page, "Close").click();
  await button(page, "Answer").click();
  await saveEvidence(page, "Report requested by owner.");
  await page.getByText("Answered (1)").click();
  await button(page, "Reopen").click();
  await expect(button(page, "Answer")).toBeVisible();
  await button(page, "Edit").click();
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("Inspecting");
  await button(page, "Save property").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Try the demo" }).click();
  await expect(page.getByText("My first home")).toHaveCount(0);
  await button(page, "Reset").click();
  await button(page, "Reset demo").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "My workspace" }).click();
  await expect(page.locator(".guide")).toContainText("$810,000");
  await page.getByRole("button", { name: /Evidence \(/ }).click();
  await expect(page.getByText("Back fence needs a closer look.")).toBeVisible();
  await expect(page.getByText("Inspecting", { exact: true }).last()).toBeVisible();
});
test("backup round trip to a clean profile, rejection, cancel and remove", async ({
  page,
  browser
}) => {
  await page.goto("/");
  await addHome(page);
  await button(page, "Data & backup").click();
  const downloaded = page.waitForEvent("download");
  await button(page, "Export JSON backup").click();
  await button(page, "Saved").click();
  await expect(button(page, "Export JSON backup")).toBeVisible();
  const path = await (await downloaded).path();
  const bytes = await readFile(path);
  const input = page.locator("input[type=file]");
  await input.setInputFiles({
    name: "wrong.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":99}')
  });
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Invalid backup");
  await input.setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: bytes });
  await button(page, "Close").click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "My first home" })).toBeVisible();
  const clean = await browser.newPage();
  try {
    await clean.goto(new URL("/", page.url()).href);
    await expect(clean.getByText("Start your shortlist")).toBeVisible();
    await button(clean, "Data & backup").click();
    await clean
      .locator("input[type=file]")
      .setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: bytes });
    await button(clean, "Replace and restore").click();
    await expect(clean.getByRole("heading", { name: "My first home" })).toBeVisible();
    await button(clean, "Edit").click();
    await button(clean, "Remove property").click();
    await button(clean, "Remove permanently").click();
    await expect(clean.getByText("Start your shortlist")).toBeVisible();
  } finally {
    await clean.close();
  }
});
test("stale tab cannot overwrite a newer file", async ({ page, context }) => {
  await page.goto("/");
  await addHome(page);
  const other = await context.newPage();
  await other.goto("/");
  await button(other, "Add inspection note").click();
  await other.getByLabel("Excerpt or observation").fill("Do not overwrite");

  await button(page, "Add inspection note").click();
  await saveEvidence(page, "Keep this newer value");
  await expect(other.getByRole("dialog")).toContainText("Changed in another tab");
  await button(other, "Save note").click();
  await page.reload();
  await expect(page.getByText("Keep this newer value")).toBeVisible();
});
test("mobile Chinese labels and horizontal fit", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/demo");
  await button(page, "中").click();
  await button(page, "查看房源").first().click();
  await expect(button(page, "更新报价")).toBeVisible();
  await expect(page.getByRole("heading", { name: "14 Wattle Lane" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await expect(page.getByRole("link", { name: "区域", exact: true })).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "建立你的购房清单" })).toBeVisible();
});
test("portable demo runs without a server or outbound requests", async ({ page, context }) => {
  const requests: string[] = [];
  page.on("request", (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url());
  });
  await context.setOffline(true);
  await page.goto(pathToFileURL("dist/AreaScope-Demo.html").href);
  await expect(page.getByRole("link", { name: "My workspace" })).toHaveCount(0);
  await checkDemo(page);
  expect(requests).toEqual([]);
});

test("offline personal file, search, reporting and isolated sample data", async ({
  page,
  context
}) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL("dist/AreaScope.html").href);
  await addHome(page);
  await page.reload();
  await page.getByLabel("Search homes").fill("Nowhere");
  await expect(page.getByText("No matching properties")).toBeVisible();
  await button(page, "Clear filters").click();
  await button(page, "Data & backup").click();
  const download = page.waitForEvent("download");
  await button(page, "Export current property report").click();
  const report = await readFile(await (await download).path(), "utf8");
  expect(report).toContain("My first home");
  expect(report).not.toContain("Wattle Lane");
  await button(page, "Close").click();
  await page.getByRole("link", { name: "Try the demo" }).click();
  await expect(page.getByRole("heading", { name: "14 Wattle Lane" })).toBeVisible();
  await page.getByRole("link", { name: "My workspace" }).click();
  await expect(page.getByRole("heading", { name: "My first home" })).toBeVisible();
});

test("a damaged local file is kept intact and can be exported for recovery", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("areascope:book:v1:personal", "damaged"));
  await page.goto("/");
  await expect(page.getByText(/Saved data could not be read/)).toBeVisible();
  const download = page.waitForEvent("download");
  await button(page, "Download raw copy").click();
  expect(await readFile(await (await download).path(), "utf8")).toBe("damaged");
  await expect(button(page, "Add property")).toHaveCount(0);
});
test("same price adds evidence and preserves the last real delta", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/demo");
  await button(page, "Update price").click();
  await button(page, "Try a sample agent reply").click();
  const first = page.getByRole("radio", { name: "$780,000" });
  await first.focus();
  await first.press("ArrowDown");
  await expect(page.getByRole("radio", { name: "$775,000" })).toBeChecked();
  await button(page, "Choose another amount").click();
  await expect(button(page, "Review update")).toBeDisabled();
  await first.check();
  await page.getByRole("radio", { name: "This is a new guide" }).check();
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await expect(page.getByTestId("delta")).toHaveText("+$5,000");
  const dots = page.locator("[data-home=demo-b] [role=img]");
  await expect(dots).toHaveCount(3);
  await expect(dots.first()).toHaveAccessibleName("$785,000 corrected to $775,000, 3 Dec");
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Seller reconfirmed $780,000 today.");
  await button(page, "Save as evidence · guide unchanged").click();
  await expect(button(page, "Evidence (7)")).toBeVisible();
  await page.reload();
  await expect(page.locator(".guide")).toHaveText("$780,000");
  await expect(page.getByTestId("delta")).toHaveText("+$5,000");
  await button(page, "Evidence (7)").click();
  await expect(page.locator("#history")).toContainText("Seller reconfirmed $780,000 today.");
});
test("explicit correction strikes the earlier amount without a delta", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/demo");
  await expect(button(page, "$785,000 corrected to $775,000, 3 Dec").locator("s")).toBeVisible();
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Figure supplied today $774,000.");
  await expect(button(page, "Review update")).toBeDisabled();
  await page.getByRole("radio", { name: "This corrects an earlier figure" }).check();
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await expect(page.getByText("Corrected from $775,000")).toBeVisible();
  await expect(button(page, "$775,000 corrected to $774,000, 4 Dec").locator("s")).toBeVisible();
  await expect(page.getByTestId("delta")).toHaveCount(0);
  await expect(page.locator("[data-home=demo-b] [role=img]")).toHaveCount(0);
});
test("asking does not clear a conflict in detail or compare", async ({ page }) => {
  await page.goto("/demo");
  await button(page, "Ask").first().click();
  await button(page, "Copy draft").click();
  await button(page, "Mark as asked").click();
  const row = page.locator('[data-question="parking-plan"]');
  await expect(row).toContainText(/Conflict.*Awaiting reply.*Asked today/);
  await page.reload();
  await button(page, "Compare").click();
  await expect(row).toContainText(/Conflict.*Awaiting reply.*Asked today/);
});
test("mobile restore warns before preview and cancel preserves unexported edits", async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await addHome(page);
  await button(page, "Data & backup").click();
  const download = page.waitForEvent("download");
  await button(page, "Export JSON backup").click();
  await button(page, "Saved").click();
  await expect(button(page, "Export JSON backup")).toBeVisible();
  const backup = await readFile(await (await download).path());
  expect(JSON.parse(backup.toString())).toMatchObject({
    version: 2,
    exportedAt: expect.any(String),
    changesSinceExport: 0
  });
  await button(page, "Close").click();
  await button(page, "Add inspection note").click();
  await saveEvidence(page, "Quiet courtyard");
  await button(page, "Data & backup").click();
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: backup });
  await expect(button(page, "Replace and restore")).toHaveCount(0);
  await button(page, "Continue without exporting").click();
  // The preview can put the new button under the previous click.
  await button(page, "Replace and restore").hover();
  await expect(button(page, "Replace and restore")).toHaveCSS(
    "background-color",
    "rgb(130, 43, 33)"
  );
  await page.mouse.move(0, 0);
  await expect(button(page, "Replace and restore")).toHaveCSS(
    "background-color",
    "rgb(163, 58, 43)"
  );
  await button(page, "Cancel").click();
  await page.reload();
  await button(page, "Shortlist").click();
  await page.locator("[data-home]").first().click();
  await expect(page.getByText("Quiet courtyard")).toBeVisible();
});
test("mobile day selection, matching top question, visible price and linked observation", async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await expect(page.getByText("2 to ask · 1 awaiting reply")).toBeVisible();
  const question = await page.locator("[data-question] strong").first().innerText();
  await page.locator("button[aria-pressed=false][aria-label]").first().click();
  await expect(page.getByText("No visits on this day")).toBeVisible();
  await button(page, "Checks").click();
  await expect(page.locator("[data-question]").first()).toContainText(question);
  await button(page, "Today").click();
  await button(page, "Open visit").first().click();
  await expect(page.locator("[data-question]").first()).toContainText(question);
  await expect(page.locator(".guide")).toBeInViewport({ ratio: 1 });
  await button(page, "Add inspection note").click();
  await page.getByLabel("Link to a question").selectOption({ label: question });
  await page.getByLabel("Excerpt or observation").fill("Gate was locked.");
  await page.setViewportSize({ width: 390, height: 400 });
  const save = page
    .getByRole("dialog")
    .locator("header")
    .getByRole("button", { name: "Save note" });
  await expect(save).toBeInViewport({ ratio: 1 });
  const top = (await save.boundingBox())!.y;
  await page.getByText("More", { exact: true }).click();
  await page.getByLabel("Source link (optional)").focus();
  await expect(save).toBeInViewport({ ratio: 1 });
  expect((await save.boundingBox())!.y).toBeCloseTo(top, 0);
  await save.click();
  await expect(page.locator("[data-question]").first().locator("..")).toContainText(
    "Gate was locked."
  );
});
test("restore fifty v1 properties, filter passed homes and retain comparison preferences", async ({
  page
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await button(page, "Data & backup").click();
  const homes = Array.from({ length: 50 }, (_, i) => ({
    id: "home" + i,
    name: i === 49 ? "Passed home" : "Sample " + i,
    suburb: "Perth",
    stage: i === 49 ? "Passed" : "Watching",
    url: "",
    beds: null,
    baths: null,
    area: null,
    kind: "House",
    checks: [],
    entries: []
  }));
  await page.locator("input[type=file]").setInputFiles({
    name: "legacy.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 1, mode: "personal", homes }))
  });
  await button(page, "Replace and restore").click();
  await expect(page.locator("[data-home]")).toHaveCount(49);
  await expect(page.locator("[data-home]").nth(9)).toBeInViewport({ ratio: 1 });
  await button(page, "All").click();
  await expect(page.getByText("Passed home")).toBeHidden();
  await page.getByText("Passed (1)").click();
  await expect(page.getByText("Passed home")).toBeVisible();
  await button(page, "Compare").click();
  await expect(page.getByText("Passed home")).toHaveCount(0);
  await page.getByLabel("Minimum beds").fill("2");
  await page.getByLabel("Budget · AUD").fill("800000");
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("areascope:book:v1:personal")!).prefs)
    )
    .toEqual({ minBeds: 2, budget: 800000 });
  await page.reload();
  await button(page, "Compare").click();
  await expect(page.getByLabel("Minimum beds")).toHaveValue("2");
  await expect(page.getByLabel("Budget · AUD")).toHaveValue("800000");
});
test("one-step note can be voided without erasing the source", async ({ page }) => {
  await page.goto("/");
  await addHome(page);
  await page.getByRole("button", { name: /Paste an email/ }).click();
  await saveEvidence(page, "Fictional visit observation");
  await button(page, "Evidence (1)").click();
  await page.getByText("Void evidence").click();
  await button(page, "Confirm void").click();
  await expect(page.locator("#history s")).toHaveText("Fictional visit observation");
  await page.reload();
  await expect(page.getByText("Fictional visit observation")).toHaveCount(0);
  await button(page, "Evidence (1)").click();
  await expect(page.locator("#history s")).toHaveText("Fictional visit observation");
});
test("Chinese long address fits the week, tablet sheet and three-column layout", async ({
  page
}) => {
  await page.setViewportSize({ width: 1024, height: 850 });
  await page.goto("/demo");
  await button(page, "Edit").click();
  const address = "Unit 12/345 Great Eastern Highway";
  await page.getByLabel("Address or nickname").fill(address);
  await page.getByLabel("Suburb", { exact: true }).fill("Rivervale");
  await button(page, "Save property").click();
  await expect(page.locator("h1")).toHaveText(address + ", Rivervale");
  await button(page, "中").click();
  for (const width of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    if (width === 768) {
      await button(page, "‹ 清单").click();
      await page.locator("[data-home=demo-b]").click();
    }
    const title = page.getByRole("heading", { name: address + ", Rivervale" });
    await expect(title).toBeVisible();
    await expect
      .poll(() =>
        title.evaluate(
          (el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1
        )
      )
      .toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    );
    if (width === 1024)
      expect((await page.locator(".guide").boundingBox())!.x).toBeLessThan(
        (await page.locator("[data-question]").first().boundingBox())!.x
      );
    if (width === 768) await expect(button(page, "‹ 清单")).toBeVisible();
    if (width === 390) await expect(button(page, "查看房源").first()).toBeVisible();
  }
});
test("a buyer can flag conflicting sources on any topic and preserve a manual guide", async ({
  page
}) => {
  await page.goto("/");
  await button(page, "Add property").click();
  await page.getByLabel("Address or nickname").fill("Example terrace");
  await page.getByLabel("Suburb", { exact: true }).fill("Perth");
  await page.getByLabel("Guide · AUD").fill("820000");
  await page.getByLabel("Initial note").fill("Courtyard faces north");
  await button(page, "Save property").click();
  await expect(page.getByText("Manual entry: Offers from $820,000")).toBeVisible();
  await button(page, "Add evidence").click();
  await saveEvidence(page, "Plan shows a south-facing courtyard");
  await button(page, "Add check").click();
  await page.getByLabel("Question to check").fill("Which direction does the courtyard face?");
  await expect(page.getByText("Link evidence")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("checkbox")).toHaveCount(3);
  await expect(page.getByLabel("Courtyard faces north")).toBeVisible();
  await page.getByLabel("Courtyard faces north").check();
  await page.getByLabel("Plan shows a south-facing courtyard").check();
  await button(page, "Save check").click();
  await expect(page.locator("[data-question]")).toContainText(/courtyard.*Conflict.*To ask/);
  await button(page, "Resolve").click();
  await expect(page.getByRole("dialog")).toContainText("Courtyard faces north");
  await expect(page.getByRole("dialog")).toContainText("Plan shows a south-facing courtyard");
  await button(page, "Close").click();
  await page.getByRole("button", { name: /Paste an email/ }).click();
  await page.getByLabel("Excerpt or observation").fill("Land 500 m². Guide $810 000 - $830 000.");
  await button(page, "Record as price update?").click();
  const group = page.getByRole("radiogroup", { name: "Select the new guide" });
  await expect(group.getByRole("radio")).toHaveCount(2);
  await group.getByRole("radio", { name: "$810,000" }).check();
  await page.getByRole("radio", { name: "This is a new guide" }).check();
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await expect(page.locator(".guide")).toHaveText("$810,000");
  await expect(page.getByTestId("guide-range")).toHaveText("$810 000 - $830 000");
  await expect(page.getByTestId("delta")).toHaveCount(0);
});

test("Today covers the Perth week and retains an asked conflict on return from a visit", async ({
  page
}) => {
  await page.clock.setFixedTime(new Date("2026-12-05T09:00:00+08:00"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await expect(page.getByText("2 to ask · 1 awaiting reply")).toBeVisible();
  for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri", "Sun"]) {
    const cell = page.getByRole("button", { name: new RegExp("^" + day + " ") });
    await cell.click();
    await expect(cell).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("No visits on this day")).toBeVisible();
    await expect(page.getByText("Needs attention")).toBeVisible();
    await expect(page.getByText("Later this week")).toHaveCount(day === "Sun" ? 0 : 1);
  }
  await page.getByRole("button", { name: /^Sat / }).click();
  await button(page, "Open visit").first().click();
  await button(page, "Ask").first().click();
  await button(page, "Copy draft").click();
  await button(page, "Mark as asked").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "‹ Today").click();
  await expect(page.getByText("1 to ask · 2 awaiting reply")).toBeVisible();
  await expect(page.locator("[data-question]").first()).toContainText(
    /Conflict.*Awaiting reply.*Asked today/
  );
  await button(page, "Checks").click();
  await expect(page.locator("[data-question]").first()).toContainText(
    /Conflict.*Awaiting reply.*Asked today/
  );
});

test("sharing metadata uses the configured origin or a relative demo image", async ({ page }) => {
  await page.goto("/demo");
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const expected = site ? new URL("/og.png", site).href : "/og.png";
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", expected);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", expected);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image"
  );
  const image = await page.request.get("/og.png");
  expect(image.headers()["content-type"]).toBe("image/png");
  const png = await image.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("voiding the correction target restores the real change across reload", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/demo");
  await button(page, "$785,000 corrected to $775,000, 3 Dec").click();
  await page.getByText("Void evidence").click();
  await button(page, "Confirm void").click();
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(page.locator(".guide")).toHaveText("$775,000");
    await expect(page.getByTestId("delta")).toHaveText("+$15,000");
    await expect(page.getByText(/Corrected from/)).toHaveCount(0);
    await expect(button(page, "$760,000, 28 Nov")).toBeVisible();
    await expect(button(page, "$775,000, 4 Dec")).toBeVisible();
    await expect(page.locator("button s")).toHaveCount(0);
  }
});
test("backfill keeps the current guide and orders dated points after reload", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/");
  await button(page, "Add property").click();
  await page.getByLabel("Address or nickname").fill("Sample cottage");
  await page.getByLabel("Suburb", { exact: true }).fill("Perth");
  await page.getByLabel("Guide · AUD").fill("700000");
  await button(page, "Save property").click();
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Offers from $690,000.");
  await page.getByLabel("Source date").fill("2026-10-01");
  await expect(page.getByRole("radiogroup", { name: "Change type" })).toHaveCount(0);
  await button(page, "Review update").click();
  await expect(page.getByRole("dialog")).toContainText(
    "Added to the history. The current guide stays $700,000."
  );
  await button(page, "Approve update").click();
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(page.locator(".guide")).toHaveText("$700,000");
    await expect(page.getByTestId("delta")).toHaveText("+$10,000");
    const points = page.getByRole("button", { name: /^\$/ });
    await expect(points).toHaveCount(2);
    await expect(points.first()).toHaveAccessibleName("$690,000, 1 Oct");
    await expect(points.last()).toHaveAccessibleName("$700,000, 14 Dec");
  }
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("New asking price $700,000.");
  await page.getByLabel("Price type").selectOption("Asking price");
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await expect(page.getByText("Asking price · AUD")).toBeVisible();
  await expect(page.getByTestId("delta")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^\$/ })).toHaveCount(3);
});

test("whole drafts keep original question and price follow-up dates", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/");
  await addHome(page);
  async function ask() {
    await button(page, "Draft enquiry").click();
    await button(page, "Copy draft").click();
    await button(page, "Mark as asked").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  async function question(label: string) {
    await button(page, "Add check").click();
    await page.getByLabel("Question to check").fill(label);
    await button(page, "Save check").click();
  }
  await question("Which parking bay?");
  await ask();
  await page.clock.setFixedTime(new Date("2026-12-16T09:00:00+08:00"));
  await question("Where is the store room?");
  await ask();
  await page.reload();
  await expect(page.locator("[data-question]").first()).toContainText("Asked 14 Dec");
  const stored = await page.evaluate(
    () => JSON.parse(localStorage.getItem("areascope:book:v1:personal")!).homes[0]
  );
  await button(page, "Draft enquiry").click();
  await button(page, "Copy draft").click();
  await expect(page.getByRole("dialog")).toContainText("Awaiting reply since 14 Dec");
  await expect(button(page, "Mark as asked")).toHaveCount(0);
  expect(stored.priceAskedAt).toBe("2026-12-14");
  expect(stored.checks).toMatchObject([{ askedAt: "2026-12-14" }, { askedAt: "2026-12-16" }]);
});
test("backup due after five edits clears only on confirmed download", async ({ page }) => {
  await page.goto("/");
  await addHome(page);
  for (let n = 2; n <= 5; n++) {
    await expect(button(page, "Backup due")).toHaveCount(0);
    await button(page, "Add evidence").click();
    await saveEvidence(page, "Sample observation " + n);
  }
  await button(page, "Backup due").click();
  const snapshot = () => page.evaluate(() => localStorage.getItem("areascope:book:v1:personal")!);
  const before = await snapshot();
  expect(JSON.parse(before).changesSinceExport).toBe(5);
  async function start() {
    const downloaded = page.waitForEvent("download");
    await button(page, "Export JSON backup").click();
    await expect(page.getByText("Did the file save?")).toBeVisible();
    await downloaded;
    expect(await snapshot()).toBe(before);
  }
  await start();
  await button(page, "Not saved").click();
  expect(await snapshot()).toBe(before);
  await start();
  await button(page, "Close").click();
  expect(await snapshot()).toBe(before);
  await button(page, "Backup due").click();
  await start();
  await button(page, "Saved").click();
  await expect(button(page, "Export JSON backup")).toBeVisible();
  expect(JSON.parse(await snapshot())).toMatchObject({
    changesSinceExport: 0,
    exportedAt: expect.any(String)
  });
  await button(page, "Close").click();
  await page.reload();
  await expect(button(page, "Data & backup")).toBeVisible();
  await expect(button(page, "Backup due")).toHaveCount(0);
});
test("export before restore waits for confirmation and cancel keeps the book", async ({ page }) => {
  await page.goto("/");
  await addHome(page);
  await button(page, "Data & backup").click();
  await page.locator("input[type=file]").setInputFiles({
    name: "empty.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 2, mode: "personal", homes: [] }))
  });
  await button(page, "Export and continue").click();
  await expect(button(page, "Replace and restore")).toHaveCount(0);
  await button(page, "Not saved").click();
  await expect(button(page, "Replace and restore")).toHaveCount(0);
  await button(page, "Export and continue").click();
  await button(page, "Saved").click();
  await expect(button(page, "Replace and restore")).toBeVisible();
  await button(page, "Cancel").click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "My first home" })).toBeVisible();
});

test("a backdated legacy correction does not block the personal book", async ({ page }) => {
  await page.goto("/");
  await addHome(page);
  await page.evaluate(() => {
    const key = "areascope:book:v1:personal";
    const book = JSON.parse(localStorage.getItem(key)!);
    const source = { source: "Agent", basis: "Offers from", url: "" };
    book.homes[0].entries = [
      {
        ...source,
        id: "e1",
        day: "2026-12-10",
        guide: 700000,
        quote: "Offers from $700,000",
        change: "revision"
      },
      {
        ...source,
        id: "e2",
        day: "2026-12-05",
        guide: 695000,
        quote: "Offers from $695,000",
        change: "correction"
      }
    ];
    localStorage.setItem(key, JSON.stringify(book));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: "My first home", level: 1 })).toBeVisible();
  await expect(page.locator(".guide")).toContainText("$700,000");
  // Next also mounts an empty route announcer with the alert role.
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(0);
  await button(page, "Add inspection note").click();
  await saveEvidence(page, "Check the flyscreen.");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("areascope:book:v1:personal")!).homes[0].entries[1].change
    )
  ).toBe("revision");
});

test("a quoted reduction shows the delta against the stored guide", async ({ page }) => {
  await page.goto("/");
  await button(page, "Add property").click();
  await page.getByLabel("Address or nickname").fill("Test cottage");
  await page.getByLabel("Suburb", { exact: true }).fill("Perth");
  await page.getByLabel("Guide · AUD").fill("760000");
  await button(page, "Save property").click();
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Reduced from $800,000 to $740,000.");
  await page.getByRole("radio", { name: "$740,000" }).check();
  await page.getByRole("radio", { name: "This is a new guide" }).check();
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await expect(page.locator(".guide")).toContainText("$740,000");
  await expect(page.getByTestId("delta")).toHaveText("−$20,000");
  await expect(page.getByTestId("guide-range")).toHaveCount(0);
});

test("voiding a middle correction keeps the original corrected figure", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/demo");
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Figure supplied today $774,000.");
  await page.getByRole("radio", { name: "This corrects an earlier figure" }).check();
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await button(page, "$775,000 corrected to $774,000, 4 Dec").click();
  await page.getByText("Void evidence").click();
  await button(page, "Confirm void").click();
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(page.locator(".guide")).toHaveText("$774,000");
    await expect(page.getByText("Corrected from $785,000")).toBeVisible();
    await expect(page.getByTestId("delta")).toHaveCount(0);
    await expect(button(page, "$785,000 corrected to $774,000, 3 Dec").locator("s")).toBeVisible();
  }
});

test("modal focus returns to the opener or the replacement heading", async ({ page }) => {
  await page.goto("/");
  await addHome(page);
  await expect(page.getByRole("heading", { level: 1, name: "My first home" })).toBeFocused();
  const update = button(page, "Update price");
  await update.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(update).toBeFocused();
  const quick = page.getByRole("button", { name: /Paste an email/ });
  await quick.click();
  await saveEvidence(page, "Look at the garden.");
  await expect(quick).toBeFocused();
});

test("an awaiting question shows its original date instead of a repeat action", async ({
  page
}) => {
  await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+08:00"));
  await page.goto("/demo");
  const card = page.locator('[data-question="q2"]').locator("..");
  await card.getByRole("button", { name: "Ask", exact: true }).click();
  await button(page, "Copy draft").click();
  await expect(page.getByRole("dialog")).toContainText("Awaiting reply since 3 Dec");
  await expect(button(page, "Mark as asked")).toHaveCount(0);
  await button(page, "Close").click();
  await button(page, "中").click();
  await card.getByRole("button", { name: "询问", exact: true }).click();
  await button(page, "复制草稿").click();
  await expect(page.getByRole("dialog")).toContainText("自12月3日起等待回复");
  await expect(button(page, "标为已问")).toHaveCount(0);
});

test("evidence links open for a single source and disappear after voiding it", async ({ page }) => {
  await page.goto("/");
  await addHome(page);
  await button(page, "Add inspection note").click();
  await saveEvidence(page, "View of the garden.");
  await button(page, "Add check").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("checkbox", { name: "View of the garden." })).toBeVisible();
  await button(page, "Close").click();
  await button(page, "Evidence (1)").click();
  await page.getByText("Void evidence").click();
  await button(page, "Confirm void").click();
  await expect(page.getByText("Void evidence")).toHaveCount(0);
  await button(page, "Add check").click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Link evidence")).toHaveCount(0);
  await expect(dialog.getByRole("checkbox")).toHaveCount(0);
});

test("saving a note after a tap keeps the details scroll position", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await button(page, "Open visit").first().click();
  await expect(page.getByRole("heading", { name: "14 Wattle Lane" })).toBeVisible();

  const add = button(page, "Add inspection note");
  const panel = await add.evaluateHandle((node) => {
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (
        /^(auto|scroll)$/.test(getComputedStyle(parent).overflowY) &&
        parent.scrollHeight > parent.clientHeight
      ) {
        parent.scrollTop = parent.scrollHeight;
        return parent;
      }
    }
    throw new Error("Expected a scrollable details panel");
  });
  const before = await panel.evaluate((node) => node.scrollTop);
  expect(before).toBeGreaterThan(2);

  // Simulate a tap that opens the dialog without giving the button focus.
  await add.evaluate((node: HTMLButtonElement) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    node.click();
  });
  await page.getByLabel("Excerpt or observation").fill("Garden gate needs a closer look.");
  await button(page, "Save note").evaluate((node: HTMLButtonElement) => node.click());
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button(page, "Evidence (6)")).toBeVisible();
  const after = await panel.evaluate((node) => node.scrollTop);
  expect(Math.abs(after - before)).toBeLessThanOrEqual(2);
  await expect(page.locator("main h1")).not.toBeFocused();
});

test("an updated dash range shows both endpoints without a delta", async ({ page }) => {
  await page.goto("/");
  await button(page, "Add property").click();
  await page.getByLabel("Address or nickname").fill("Test cottage");
  await page.getByLabel("Suburb", { exact: true }).fill("Perth");
  await page.getByLabel("Guide · AUD").fill("760000");
  await button(page, "Save property").click();
  await button(page, "Update price").click();
  await page.getByLabel("Excerpt or observation").fill("Now $750,000 - $800,000");
  await page.getByRole("radio", { name: "$750,000" }).check();
  await page.getByRole("radio", { name: "This is a new guide" }).check();
  await button(page, "Review update").click();
  await button(page, "Approve update").click();
  await expect(page.locator(".guide")).toContainText("$750,000");
  await expect(page.getByTestId("guide-range")).toContainText("$750,000 - $800,000");
  await expect(page.getByTestId("delta")).toHaveCount(0);
});

for (const surface of ["web", "portable"]) {
  test(`returning to the ${surface} demo can move visits without losing notes`, async ({
    page
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.setFixedTime(new Date("2026-12-13T23:58:00+08:00"));
    await page.goto(surface === "web" ? "/demo" : pathToFileURL("dist/AreaScope-Demo.html").href);
    await button(page, "Open visit").first().click();
    const question = await page.locator("[data-question] strong").first().innerText();
    await button(page, "Add inspection note").click();
    await page.getByLabel("Link to a question").selectOption({ label: question });
    await saveEvidence(page, "Recheck the visitor parking sign.");
    const saved = () => page.evaluate(() => localStorage.getItem("areascope:book:v1:demo"));
    const before = await saved();
    await page.clock.setFixedTime(new Date("2026-12-14T00:02:00+08:00"));
    await page.reload();
    await expect(page.getByText("No visits on this day")).toBeVisible();
    expect(await saved()).toEqual(before);
    const move = button(page, "Move demo visits to today");
    await expect(move).toBeInViewport({ ratio: 1 });
    await button(page, "中").click();
    await button(page, "将示例看房移至今天").click();
    await expect(button(page, "查看房源")).toHaveCount(2);
    await page.reload();
    await button(page, "EN").click();
    await button(page, "Open visit").first().click();
    await expect(page.locator("[data-question]").first().locator("..")).toContainText(
      "Recheck the visitor parking sign."
    );
    await button(page, "Reset").click();
    await button(page, "Reset demo").click();
    await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
    await expect(button(page, "Open visit")).toHaveCount(2);
    await expect(move).toHaveCount(0);
    await button(page, "Open visit").first().click();
    await expect(page.getByText("Recheck the visitor parking sign.")).toHaveCount(0);
  });
}
