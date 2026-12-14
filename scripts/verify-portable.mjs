import { createHash } from "node:crypto";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const files = [
  ["AreaScope-Demo.html", "demo", 337029],
  ["AreaScope.html", "personal", 337033]
];
const manifest = [];
const summary = [
  "## Tested offline files",
  "",
  "| File | Bytes | Limit (+5%) | SHA-256 |",
  "| --- | ---: | ---: | --- |"
];
for (const [name, mode, baseline] of files) {
  const bytes = await readFile(join("dist", name));
  const limit = Math.floor(baseline * 1.05);
  if (bytes.length > limit)
    throw new Error(`${name} exceeds the ${limit} byte budget (${bytes.length} bytes)`);
  if (!bytes.includes(`<body data-start="${mode}">`) || !bytes.includes("</html>")) {
    throw new Error(`${name} is incomplete or opens the wrong workspace`);
  }
  const hash = createHash("sha256").update(bytes).digest("hex");
  manifest.push(hash + "  " + name);
  summary.push(`| ${name} | ${bytes.length} | ${limit} | ${hash} |`);
}
await writeFile("dist/SHA256SUMS", manifest.join("\n") + "\n");
const report = summary.join("\n") + "\n";
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, report);
