/** @jest-environment node */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";

test("public review files exclude private drafts and personal identifiers", () => {
  expect(
    readdirSync("docs/reviews")
      .filter((name) => !name.startsWith("."))
      .sort()
  ).toEqual(["CODEX_IMPLEMENTATION_REPORT.md", "DESIGN_CHANGES_REPORT.md"]);
  const ignored = readFileSync(".gitignore", "utf8").split("\n");
  expect(ignored).toEqual(expect.arrayContaining([".private/", "dist"]));
  const scan = spawnSync("git", ["grep", "-lE", "[/]Users/|@(go1|gmail)[.]com", "--"], {
    encoding: "utf8"
  });
  expect(scan.stdout).toBe("");
  expect(scan.status).toBe(1);
});
test("README offers a browser download and a local WebM poster without localhost links", () => {
  const readme = readFileSync("README.md", "utf8");
  const first = readme.split("<picture>")[0];
  expect(first).toContain("## Try it without installing");
  expect(first).toContain(
    "](https://github.com/HAIXIN-ZHANG/property-tracker/releases/latest/download/AreaScope-Demo.html)"
  );
  expect(readme).not.toContain("](http://localhost:");
  expect(readme).toContain("](docs/media/demo-poster.png)](docs/media/demo.webm)");
  for (const file of ["docs/media/demo-poster.png", "docs/media/demo.webm", "public/og.png"])
    expect(statSync(file).size).toBeGreaterThan(0);
});
