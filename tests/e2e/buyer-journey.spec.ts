import { test, expect, type Page, type Locator } from "@playwright/test";
import { readFile } from "node:fs/promises";

// Count deliberate UI activations. Report field entry, selection and file input separately.
test("five-home buyer journey survives a two-week return and transfer", async ({
  page,
  browser
}) => {
  const clicks: string[] = [];
  let inputs = 0;
  const click = async (target: string | Locator, p: Page = page) => {
    const control =
      typeof target === "string" ? p.getByRole("button", { name: target, exact: true }) : target;
    await control.click();
    clicks.push(typeof target === "string" ? target : target.toString());
  };
  const fill = async (label: string, value: string) => {
    await page.getByLabel(label, { exact: true }).fill(value);
    inputs++;
  };
  const date = async (day: number) =>
    page.clock.setFixedTime(
      new Date("2026-12-" + String(day).padStart(2, "0") + "T09:00:00+08:00")
    );
  await date(7);
  await page.goto("/");
  for (let i = 1; i <= 5; i++) {
    await click("Add property");
    await fill("Address or nickname", "Trial home " + i);
    await fill("Suburb", "Perth");
    await fill("Beds", i === 4 ? "2" : "3");
    await fill("Baths", "2");
    await fill("Land · m²", String(300 + i * 10));
    await page.getByLabel("Listing link").fill("https://example.invalid/home-" + i);
    inputs++;
    if (i <= 3) await fill("Guide · AUD", String(710000 + 10000 * i));
    if (i === 5) await fill("Next home open · Perth", "2026-12-14T10:00");
    await click("Save property");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await expect(page.locator("[data-home]").filter({ hasText: "No guide" })).toHaveCount(2);
  await expect(page.getByRole("heading", { name: /Trial home 5/ })).toBeVisible();
  await click("Update price");
  await fill("Excerpt or observation", "Offers from $685,000. Double garage included.");
  await click("Review update");
  await click("Approve update");
  await date(14);
  await click("Update price");
  await fill("Excerpt or observation", "Now $665 000, previously $685,000. Single carport only.");
  await click(page.getByRole("radio", { name: "$665,000" }));
  await click(page.getByRole("radio", { name: "This is a new guide" }));
  await click("Review update");
  await click("Approve update");
  await expect(page.getByTestId("delta")).toHaveText("−$20,000");
  await click("Add check");
  await fill("Question to check", "Which parking is included?");
  await expect(page.getByLabel(/Double garage/)).toBeVisible();
  await click(page.getByLabel(/Double garage/));
  await click(page.getByLabel(/Single carport/));
  await click("Save check");
  await expect(page.locator("[data-question]")).toContainText("Conflict");
  await click("Add inspection note");
  await fill("Excerpt or observation", "One covered space visible from entry.");
  await click("Save note");
  await click("Compare");
  await fill("Budget · AUD", "700000");
  await fill("Minimum beds", "3");
  const table = page.getByRole("table");
  await expect(table).toContainText("Which parking is included?");
  await expect(table).toContainText("Land size");
  await click(table.getByRole("button", { name: "Trial home 4" }));
  await click("Edit");
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("Passed");
  await click("Save property");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await click(page.locator("[data-home]").filter({ hasText: "Trial home 5" }));
  await click("Ask");
  await click("Copy draft");
  await click("Mark as asked");
  await expect(page.locator("[data-question]")).toContainText(/Conflict.*Awaiting reply/);
  await click("Resolve");
  await fill("Excerpt or observation", "Written confirmation of one carport only.");
  await click("Review update");
  await click("Approve update");
  await expect(page.getByText("Answered (1)")).toBeVisible();
  await date(28);
  await page.reload();
  await expect(page.locator("[data-home]")).toHaveCount(4);
  await expect(page.locator("[data-home]").filter({ hasText: "Trial home 5" })).toContainText(
    "$665,000"
  );
  await click("Data & backup");
  const download = page.waitForEvent("download");
  await click("Export JSON backup");
  await click("Saved");
  await expect(page.getByText(/0 changes/)).toBeVisible();
  const bytes = await readFile(await (await download).path());
  expect(JSON.parse(bytes.toString()).homes).toHaveLength(5);
  const fresh = await browser.newPage();
  try {
    await fresh.goto(new URL("/", page.url()).href);
    await click("Data & backup", fresh);
    await fresh
      .locator("input[type=file]")
      .setInputFiles({ name: "trial.json", mimeType: "application/json", buffer: bytes });
    await click("Replace and restore", fresh);
    await expect(fresh.locator("[data-home]")).toHaveCount(4);
    await expect
      .poll(() =>
        fresh.evaluate(
          () => JSON.parse(localStorage.getItem("areascope:book:v1:personal")!).homes.length
        )
      )
      .toBe(5);
    expect(clicks.length).toBeLessThanOrEqual(40);
    console.log(
      "Buyer journey",
      clicks.length,
      "activations,",
      inputs,
      "text or numeric entries, one status selection and one file input"
    );
    await test
      .info()
      .attach("Buyer journey activations", { body: clicks.join("\n"), contentType: "text/plain" });
  } finally {
    await fresh.close();
  }
});
