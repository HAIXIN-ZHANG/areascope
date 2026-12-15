/** @jest-environment node */
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

test("public review files exclude private drafts and personal identifiers", () => {
  expect(
    readdirSync("docs/reviews")
      .filter((name) => !name.startsWith("."))
      .sort()
  ).toEqual(["DESIGN_CHANGES_REPORT.md"]);
  expect(statSync("docs/VERIFICATION.md").isFile()).toBe(true);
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
  expect(first).toContain("](https://haixin-zhang.github.io/property-tracker/)");
  expect(first).toContain("](docs/CASE_STUDY.md)");
  for (const path of ["docs/CASE_STUDY.md", "docs/media/architecture.svg"])
    expect(statSync(path).size).toBeGreaterThan(0);
  expect(first).toContain(
    "](https://github.com/HAIXIN-ZHANG/property-tracker/releases/latest/download/AreaScope-Demo.html)"
  );
  expect(readme).not.toContain("](http://localhost:");
  expect(readme).toContain("](docs/media/demo-poster.png)](docs/media/demo.webm)");
  for (const file of ["docs/media/demo-poster.png", "docs/media/demo.webm", "public/og.png"])
    expect(statSync(file).size).toBeGreaterThan(0);
});

test("public guides keep internal workflow terms out of buyer documentation", () => {
  for (const file of [
    "README.md",
    "docs/VERIFICATION.md",
    "docs/WORKSPACE.md",
    "docs/DECISIONS.md",
    "docs/reviews/DESIGN_CHANGES_REPORT.md"
  ]) {
    expect(readFileSync(file, "utf8")).not.toMatch(
      /prompt|codex|claude|AI_PHASE|HISTORY_PREP|closeout/i
    );
  }
});

test.each([
  ["oversized demo", "x".repeat(353881), "exceeds"],
  ["wrong workspace", '<body data-start="personal"></body></html>', "wrong workspace"],
  ["truncated demo", '<body data-start="demo">', "incomplete"]
])("blocks release packaging for a %s", (_, demo, reason) => {
  const cwd = mkdtempSync(join(tmpdir(), "areascope-release-"));
  try {
    mkdirSync(join(cwd, "dist"));
    writeFileSync(join(cwd, "dist/AreaScope-Demo.html"), demo);
    const result = spawnSync(process.execPath, [resolve("scripts/verify-portable.mjs")], {
      cwd,
      encoding: "utf8"
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(reason);
    expect(readdirSync(join(cwd, "dist"))).not.toContain("SHA256SUMS");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
