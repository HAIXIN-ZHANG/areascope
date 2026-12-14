/** @jest-environment node */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = "docs/archive/discovery/experiment/replay.mjs";
const dir = mkdtempSync(join(tmpdir(), "areascope-test-"));
const state = join(dir, "review.json");
const input = join(dir, "proposed.json");
const run = (...args: string[]) =>
  spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
beforeAll(() => expect(run("--init", state).status).toBe(0));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
function offer(aud: number) {
  const text = "Offers from $810,000.";
  return {
    candidateId: "as-a",
    id: "a-new",
    observedAt: "2026-12-06T11:00:00+08:00",
    kind: "agent_reply",
    text,
    fields: { guidance: { value: { kind: "offers_from", aud }, excerpt: text } }
  };
}
function preview(changes: unknown[]) {
  writeFileSync(input, JSON.stringify(changes));
  return run("--preview", state, input);
}
test("a typed price must match its excerpt and the proposed field is visible before approval", () => {
  const before = readFileSync(state, "utf8");
  expect(preview([offer(910000)]).status).toBe(1);
  const result = preview([offer(810000)]);
  expect(result.status).toBe(0);
  expect(result.stdout).toMatch(/guidance.*810,000/i);
  expect(result.stdout).not.toMatch(/asking guidance|share the current price guide/i);
  expect(readFileSync(state, "utf8")).toBe(before);
});
test("a parking conflict never borrows a viewing from another property", () => {
  function parking(text: string, i: number) {
    return {
      ...offer(1),
      id: "p" + i,
      observedAt: "2026-12-06T11:0" + i + ":00+08:00",
      text,
      fields: { parking: { value: text, excerpt: text } }
    };
  }
  const first = parking("One exclusive car bay", 1);
  const other = preview([first, parking("1 exclusive car bay", 2)]);
  expect(other.status).toBe(0);
  expect(other.stdout).not.toMatch(/conflicting claims/);
  const conflict = preview([first, parking("No exclusive car bay", 2)]);
  expect(conflict.stdout).toMatch(/conflicting claims/);
  expect(conflict.stdout).not.toMatch(/patio|water|updated price/i);
});
test("replay keeps both sides of the original dispute", () => {
  const result = run();
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("Unresolved conflict");
  expect(result.stdout).toContain("Replay checks passed");
});
