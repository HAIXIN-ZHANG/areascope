import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  matchesGuide,
  parkingConflict as hasConflict,
  parkingType
} from "../../../../src/lib/research/claims.mjs";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const currency = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 0 });
const priceLabels = { offers_from: "Offers from", indicative_asking: "Indicative asking" };
const followUpTwo = new URL("follow-up-2.json", import.meta.url);

function validate(record) {
  assert.equal(record.synthetic, true, "The replay accepts synthetic records only");
  assert.equal(record.schemaVersion, 1, "Unsupported schema version");
  const priorById = new Map();
  const observed = new Map();
  for (const event of record.events) {
    assert.ok(
      record.candidates.some(({ id }) => id === event.candidateId),
      "Unknown candidate"
    );
    assert.ok(typeof event.id === "string" && event.id.trim(), "Missing observation ID");
    assert.ok(!priorById.has(event.id), `Duplicate observation: ${event.id}`);

    const instant = Date.parse(event.observedAt);
    assert.ok(Number.isFinite(instant), `Invalid observation time: ${event.id}`);
    assert.ok(
      instant > (observed.get(event.candidateId) ?? -Infinity),
      `Stale observation: ${event.id}`
    );
    observed.set(event.candidateId, instant);

    for (const [field, { value, excerpt, corrects, selectedAmount }] of Object.entries(
      event.fields
    )) {
      assert.ok(excerpt && event.text.includes(excerpt), `Missing source excerpt: ${event.id}`);
      if (field === "guidance" && value !== null) {
        assert.ok(
          value &&
            Object.hasOwn(priceLabels, value.kind) &&
            Number.isSafeInteger(value.aud) &&
            value.aud > 0,
          `Invalid advertised guidance: ${event.id}`
        );
        assert.ok(
          matchesGuide(excerpt, value.aud, selectedAmount),
          `Price must match the excerpt. For multiple amounts also specify selectedAmount: ${event.id}`
        );
      }
      if (corrects !== undefined) {
        const target = priorById.get(corrects);
        assert.ok(
          target?.candidateId === event.candidateId && Object.hasOwn(target.fields, field),
          `Correction must reference an earlier observation of the same field and candidate: ${event.id}`
        );
      }
    }
    priorById.set(event.id, event);
  }
  return record;
}

function save(path, record) {
  validate(record);
  const pendingPath = `${path}.pending`;
  writeFileSync(pendingPath, `${JSON.stringify(record, null, 2)}\n`, { mode: 0o600 });
  renameSync(pendingPath, path);
}

function append(path, ...events) {
  const record = readJson(path);
  save(path, { ...record, events: [...record.events, ...events] });
}

function reviewUpdate(path, updatePath) {
  const before = validate(readJson(path));
  const observations = readJson(updatePath);
  assert.ok(
    Array.isArray(observations) && observations.length,
    "Expected a nonempty observation array"
  );
  const after = validate({ ...before, events: [...before.events, ...observations] });
  const token = createHash("sha256")
    .update(JSON.stringify([before, observations]))
    .digest("hex");
  return { after, observations, token };
}

function applyUpdate(path, updatePath, acceptedToken) {
  const lock = `${path}.lock`;
  mkdirSync(lock, { mode: 0o700 });
  try {
    const review = reviewUpdate(path, updatePath);
    assert.equal(review.token, acceptedToken, "Review is stale. Preview this update again.");
    writeFileSync(`${lock}/next.json`, `${JSON.stringify(review.after, null, 2)}\n`, {
      mode: 0o600
    });
    renameSync(`${lock}/next.json`, path);
  } finally {
    rmSync(lock, { recursive: true });
  }
}

function project(record) {
  return record.candidates.map((candidate) => {
    const history = record.events.filter((event) => event.candidateId === candidate.id);
    const current = {};
    const parkingEvidence = new Map();
    for (const event of history) {
      for (const [field, claim] of Object.entries(event.fields)) {
        const entry = { ...claim, sourceId: event.id, observedAt: event.observedAt };
        current[field] = entry;
        if (field === "parking") {
          parkingEvidence.delete(claim.corrects);
          parkingEvidence.set(event.id, entry);
        }
      }
    }
    const parkingConflict = hasConflict(
      [...parkingEvidence.values()].map(({ value }) => parkingType(value))
    );
    if (parkingConflict) {
      current.parking = { value: null, conflictingClaims: [...parkingEvidence.values()] };
    }
    const task = record.research[candidate.id];
    const inspection = current.inspectionObservation ? task.afterInspection : undefined;
    const needsPrice = !current.guidance?.value;
    const unknowns = [
      ...task.unknowns.filter(
        (item) => item !== "Asking guidance" && (item !== "Parking" || !current.parking)
      ),
      ...(needsPrice ? ["Asking guidance"] : []),
      ...(inspection?.unknowns ?? []),
      ...(parkingConflict ? ["Parking: conflicting claims, confirm in writing"] : [])
    ];
    const questions = [
      ...(needsPrice ? ["Could you share the current price guide?"] : []),
      ...(parkingConflict || unknowns.includes("Parking")
        ? ["Could you clarify the parking arrangement and provide the relevant plan?"]
        : []),
      ...(unknowns.includes("Title and floor plan")
        ? ["Could you send the title documents and floor plan?"]
        : []),
      ...(inspection && /water/i.test(current.inspectionObservation.excerpt)
        ? ["Are there any records about the water observed on the patio?"]
        : [])
    ];
    return {
      ...candidate,
      current,
      history,
      unknowns,
      professionalChecks: inspection?.professionalChecks ?? [],
      inspectionChecklist: task.inspectionChecklist ?? [],
      agentDraft: questions.length
        ? `Hi, regarding ${candidate.suburb}. ${questions.join(" ")} Thanks.`
        : undefined,
      nextAction: parkingConflict
        ? "Request written parking clarification and the plan."
        : (questions[0] ?? task.nextAction)
    };
  });
}

function show(record, candidateId) {
  console.log("Synthetic examples. Amounts are advertised guidance in AUD.");
  const shortlist = project(record);
  console.table(
    shortlist.map(({ suburb, current, nextAction }) => ({
      suburb,
      bedrooms: current.bedrooms?.value ?? "Unknown",
      bathrooms: current.bathrooms?.value ?? "Unknown",
      bedroomShortfall: Number.isInteger(current.bedrooms?.value)
        ? Math.max(0, record.minimumBedrooms - current.bedrooms.value)
        : "Unknown",
      guidance: current.guidance?.value
        ? `${priceLabels[current.guidance.value.kind]} $${currency.format(current.guidance.value.aud)}`
        : "Unknown",
      priceEvidence: current.guidance?.sourceId,
      parking: current.parking?.conflictingClaims
        ? "Unresolved conflict"
        : (current.parking?.value ?? "Unknown"),
      nextAction
    }))
  );
  for (const { suburb, unknowns, professionalChecks } of shortlist) {
    console.log(`${suburb} open: ${[...unknowns, ...professionalChecks].join(", ")}`);
  }
  const detail = shortlist.find(({ id }) => id === candidateId);
  if (candidateId) {
    assert.ok(detail, `Unknown candidate: ${candidateId}`);
    showHistory(detail);
  }
}

function showHistory({
  suburb,
  history,
  current,
  unknowns,
  professionalChecks,
  inspectionChecklist,
  agentDraft
}) {
  console.log(`\n${suburb} — supplied evidence`);
  for (const { id, kind, observedAt, sourceUrl, text, fields } of history) {
    console.log(`${id} | ${observedAt} | ${kind}${sourceUrl ? ` | ${sourceUrl}` : ""} | ${text}`);
    for (const claim of Object.values(fields)) {
      if (claim.corrects) console.log(`  Source correction of ${claim.corrects}: ${claim.excerpt}`);
    }
  }
  const latest = current.guidance;
  const earlier = history.find(({ id }) => id === latest?.corrects)?.fields.guidance;
  if (earlier?.value && latest?.value && earlier.value.kind === latest.value.kind) {
    const difference = latest.value.aud - earlier.value.aud;
    console.log(
      `Derived guide difference: AUD ${currency.format(difference)} (${latest.sourceId} minus ${latest.corrects}); price guidance only.`
    );
  }
  console.log(`Open questions: ${unknowns.join("; ")}`);
  if (inspectionChecklist.length) {
    console.log("Inspection checklist:");
    for (const check of inspectionChecklist) console.log(`- ${check}`);
  }
  if (professionalChecks.length)
    console.log(`Professional verification: ${professionalChecks.join("; ")}`);
  if (agentDraft) {
    console.log(`\nUnsent sample draft: ${agentDraft}`);
  }
}

function initialise(path) {
  const { initial, followUp, ...workspace } = readJson(new URL("cases.json", import.meta.url));
  const checkpoint = validate({ ...workspace, events: [...initial, ...followUp] });
  writeFileSync(path, `${JSON.stringify(checkpoint, null, 2)}\n`, { flag: "wx", mode: 0o600 });
}

function replay() {
  const { initial, followUp, ...workspace } = readJson(new URL("cases.json", import.meta.url));
  const path = join(mkdtempSync(join(tmpdir(), "areascope-replay-")), "shortlist.json");

  save(path, { ...workspace, events: initial });
  const capture = project(validate(readJson(path)));
  assert.equal(capture[0].current.guidance.value, null);
  assert.equal(capture[1].current.guidance.value.aud, 760000);
  assert.equal(capture[2].current.bedrooms.value, 2);
  assert.equal(capture[2].current.schoolCatchment, undefined);

  append(path, ...followUp);
  const reopened = validate(readJson(path));
  const [maylands, bassendean, bayswater] = project(reopened);
  assert.deepEqual([maylands, bayswater], [capture[0], capture[2]]);
  assert.equal(bassendean.current.bedrooms.sourceId, "b-listing-1");
  assert.equal(bassendean.current.guidance.sourceId, "b-agent-1");
  assert.equal(bassendean.history[0].fields.guidance.value.aud, 760000);
  assert.equal(bassendean.current.guidance.value.aud, 785000);
  assert.equal(bassendean.current.inspectionObservation.sourceId, "b-inspection-1");
  assert.ok(bassendean.unknowns.includes("Patio water cause and recurrence"));
  assert.ok(bassendean.unknowns.includes("Parking"));
  assert.throws(() => append(path, initial[1]), /Duplicate observation/);
  assert.throws(() => append(path, { ...initial[1], id: "b-stale" }), /Stale observation/);
  assert.throws(
    () =>
      append(path, {
        ...followUp[1],
        id: "b-broken",
        observedAt: "2026-12-04T10:00:00+08:00",
        text: ""
      }),
    /Missing source excerpt/
  );
  assert.deepEqual(readJson(path), reopened);

  const pending = reviewUpdate(path, followUpTwo);
  const proposed = project(pending.after)[1];
  assert.equal(proposed.current.guidance.value.aud, 775000);
  assert.equal(proposed.current.guidance.corrects, "b-agent-1");
  assert.deepEqual(
    proposed.current.parking.conflictingClaims.map(({ sourceId }) => sourceId),
    ["b-agent-2", "b-brochure-1"]
  );
  assert.equal(proposed.current.parking.value, null);
  assert.deepEqual(readJson(path), reopened);
  assert.throws(() => applyUpdate(path, followUpTwo, "wrong-token"), /Review is stale/);
  assert.deepEqual(readJson(path), reopened);
  applyUpdate(path, followUpTwo, pending.token);
  const final = validate(readJson(path));
  assert.deepEqual(final.events.slice(0, reopened.events.length), reopened.events);
  assert.deepEqual(project(final)[1], proposed);
  assert.throws(() => applyUpdate(path, followUpTwo, pending.token), /Duplicate observation/);
  assert.deepEqual(readJson(path), final);

  show(final, "as-b");
  console.log(
    `\nReplay checks passed. Reopen with node docs/archive/discovery/experiment/replay.mjs --show ${JSON.stringify(path)} as-b`
  );
}

const [command, path, input, token] = process.argv.slice(2);
try {
  if (command === "--show" && path) {
    show(validate(readJson(path)), input ?? "as-b");
  } else if (command === "--init" && path) {
    initialise(path);
    console.log(`Saved the synthetic first-follow-up checkpoint to ${path}`);
  } else if (command === "--preview" && path && input) {
    const pending = reviewUpdate(path, input);
    for (const event of pending.observations) {
      for (const [name, claim] of Object.entries(event.fields)) {
        const proposed =
          name === "guidance" && claim.value
            ? `${priceLabels[claim.value.kind]} $${currency.format(claim.value.aud)}`
            : JSON.stringify(claim.value);
        console.log(
          `${event.candidateId} · ${event.id} · ${name} → ${proposed} | "${claim.excerpt}"`
        );
      }
    }
    const affected = new Set(pending.observations.map(({ candidateId }) => candidateId));
    for (const candidate of project(pending.after)) {
      if (affected.has(candidate.id)) showHistory(candidate);
    }
    console.log(`\nNo write. Review token: ${pending.token}`);
  } else if (command === "--apply" && path && input && token) {
    applyUpdate(path, input, token);
    console.log(`Approved observations saved to ${path}`);
  } else if (!command) {
    replay();
  } else {
    throw new Error(
      "Use --init FILE, --show FILE [CANDIDATE_ID], --preview FILE UPDATE, or --apply FILE UPDATE REVIEW_TOKEN."
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
