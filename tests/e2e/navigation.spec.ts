import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
for (const [width, height, minimum] of [
  [390, 844, 44],
  [1280, 900, 24]
]) {
  test("navigation hit targets at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/demo");
    if (width < 768) await button(page, "Shortlist").click();
    const targets = [
      "EN",
      "中",
      "Data & backup",
      "Reset",
      "Add property",
      "Active",
      "All",
      "Passed"
    ].map((name) => button(page, name));
    const workspace = page.getByRole("link", { name: "My workspace" });
    for (const target of [...targets, workspace]) {
      await expect(target).toBeVisible();
      const box = await target.boundingBox();
      expect(box!.height, target.toString()).toBeGreaterThanOrEqual(minimum);
      expect(box!.width, target.toString()).toBeGreaterThanOrEqual(minimum);
    }
    if (width < 768) {
      for (const name of ["EN", "中"]) {
        const visual = await button(page, name).locator("span").boundingBox();
        expect(visual).toMatchObject({ width: 28, height: 22 });
      }
    }
    await workspace.click();
    const demo = page.getByRole("link", { name: "Try the demo" });
    for (const name of ["Add property", "Restore from a file"]) {
      const target = button(page, name);
      await expect(target).toBeVisible();
      const box = await target.boundingBox();
      expect(box!.height, name).toBeGreaterThanOrEqual(minimum);
      expect(box!.width, name).toBeGreaterThanOrEqual(minimum);
    }
    await expect(demo).toBeVisible();
    const box = await demo.boundingBox();
    expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(minimum);
  });
}
test("phone question actions stay above quick capture after scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await button(page, "Open visit").first().click();
  const actions = page.getByRole("button", { name: /^(Ask|Resolve|Answer)$/ });
  await expect(actions).toHaveCount(6);
  for (const action of await actions.all()) {
    await action.evaluate((node) => node.scrollIntoView({ block: "end" }));
    await expect(action).toBeInViewport({ ratio: 1 });
    expect(
      await action.evaluate((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
      })
    ).toBe(true);
  }
});
test("tablet details fully replace the list and return to it", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/demo");
  const row = page.locator("[data-home=demo-b]");
  await row.click();
  for (const width of [768, 1023]) {
    await page.setViewportSize({ width, height: 1024 });
    await expect(page.locator("aside")).toBeHidden();
    await expect(button(page, "Active")).toBeHidden();
    await expect(button(page, "Add property")).toBeHidden();
    await expect(button(page, "‹ Shortlist")).toBeVisible();
    await expect(page.getByRole("heading", { name: /14 Wattle Lane/ })).toBeVisible();
    // A long details pane scrolls independently. Bring each control inside its scrollport.
    const obscured = await page.locator("button:visible").evaluateAll((buttons) =>
      buttons
        .filter((node) => {
          node.scrollIntoView({ block: "nearest" });
          const { x, y, width, height } = node.getBoundingClientRect();
          if (x < 0 || x + width > innerWidth) return true;
          if (y < 0 || y + height > innerHeight) return true;
          return !node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        })
        .map((b) => b.textContent)
    );
    expect(obscured).toEqual([]);
  }
  await button(page, "‹ Shortlist").click();
  await expect(row).toBeVisible();
});
