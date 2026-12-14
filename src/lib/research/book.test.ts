import { initial } from "./demo";
import { amounts, isRange, matchesGuide, priceRange } from "./claims.mjs";
import {
  priceHistory,
  guideChangeCount,
  addEntry,
  group,
  voidEntry,
  enquiry,
  keyFor,
  parseBook,
  persist,
  view,
  type Book,
  type Evidence
} from "./book";

const demo = initial("demo");
const [first, second] = demo.homes;
const update: Evidence = {
  source: "Agent",
  day: "2026-12-05",
  id: "new",
  quote: "Offers from $810,000",
  url: "",
  basis: "Offers from",
  guide: 810000,
  change: "revision"
};
const clone = () => JSON.parse(JSON.stringify(demo)) as Book;
afterEach(() => localStorage.clear());

it("preserves earlier offers and reopens the correct listing", () => {
  const revised = addEntry(second, update);
  expect(view(second).guide?.guide).toBeNull();
  expect(enquiry(second)).toMatch(/price guide/);
  expect(enquiry(revised)).not.toMatch(/price guide|patio|drainage/);
  expect(view(revised).guide?.guide).toEqual(810000);
  expect(view(first).guides.map((g) => g.guide)).toEqual([760000, 785000, 775000]);
  expect(
    view(
      addEntry(revised, {
        ...update,
        id: "withdrawn",
        quote: "Price withdrawn",
        guide: null,
        change: undefined,
        basis: undefined
      })
    ).count
  ).toEqual(2);
});
it("keeps a conflict visible until an answer and restores it when voided", () => {
  const q = first.checks[0];
  const awaiting = {
    ...first,
    checks: [{ ...q, status: "awaiting" as const, askedAt: update.day }]
  };
  expect(view(awaiting)).toMatchObject({ conflict: true, awaiting: 1, toAsk: 0 });
  const settled = addEntry(awaiting, { ...update, checkId: q.id });
  expect(view(settled).conflict).toBe(false);
  expect(view(voidEntry(settled, update.id)).questions[0]).toMatchObject({
    status: "awaiting",
    conflict: true,
    evidenceIds: q.evidenceIds
  });
});
it("supports full and abbreviated AUD amounts and requires selection when ambiguous", () => {
  expect(amounts("3 bed, 2 bath, AUD 1,200,000. Offers over $810k or $1.25 million")).toEqual([
    1200000, 810000, 1250000
  ]);
  expect(amounts("报价 81万")).toEqual([810000]);
  expect(amounts("2026-04-20. Ref 8123. Phone us.")).toEqual([]);
  expect(matchesGuide("Price $910,000", 810000)).toBe(false);
  const text = "Correction: $775,000 not $785,000.";
  expect(matchesGuide(text, 775000)).toBe(false);
  expect(matchesGuide(text, 775000, 785000)).toBe(false);
  expect(matchesGuide(text, 775000, 775000)).toBe(true);
});
it("round-trips the current schema and keeps the two workspaces separate", () => {
  const encoded = persist(demo, null);
  expect(parseBook(encoded, "demo")).toEqual(demo);
  expect(() => parseBook(encoded, "personal")).toThrow();
  expect(localStorage.getItem(keyFor("personal"))).toBeNull();
});
it("rejects stale writes without replacing the latest shortlist", () => {
  const encoded = persist(demo, null);
  expect(() => persist({ ...demo, homes: [] }, null)).toThrow("stale");
  expect(localStorage.getItem(keyFor("demo"))).toBe(encoded);
});
const invalidCases: [string, (book: Book) => void][] = [
  ["unsupported version", (b) => Object.assign(b, { version: 99 })],
  ["extra field", (b) => Object.assign(b.homes[0], { token: "unexpected" })],
  ["relative URL", (b) => (b.homes[0].url = "/property")],
  ["unsafe evidence link", (b) => (b.homes[0].entries[0].url = "javascript:alert(1)")],
  ["duplicate property ID", (b) => b.homes.push(first)],
  ["duplicate evidence", (b) => b.homes[0].entries.push({ ...first.entries[0], id: "secondCopy" })],
  ["invalid date", (b) => (b.homes[0].entries[0].day = "2026-02-30")],
  ["guide mismatch", (b) => (b.homes[0].entries[0].guide = 910000)],
  ["cross-property answer", (b) => (b.homes[0].checks[0].answerId = "a1")],
  ["ambiguous quote", (b) => delete b.homes[0].entries[3].selectedAmount],
  ["invalid change type", (b) => Object.assign(b.homes[0].entries[0], { change: "guess" })],
  ["invalid export time", (b) => (b.exportedAt = "yesterday")],
  ["negative export count", (b) => (b.changesSinceExport = -1)],
  ["cross-property observation", (b) => (b.homes[0].entries[0].observationFor = "qa")],
  ["duplicate conflict reference", (b) => (b.homes[0].checks[0].evidenceIds = ["b1", "b1"])],
  ["missing conflict reference", (b) => (b.homes[0].checks[0].evidenceIds = ["b1", "x"])],
  ["conflicting status and asked date", (b) => (b.homes[0].checks[0].status = "awaiting")],
  ["negative count", (b) => (b.homes[0].beds = -1)]
];
it.each(invalidCases)("rejects %s", (name, change) => {
  const value = clone();
  change(value);
  expect(() => parseBook(JSON.stringify(value), "demo")).toThrow();
});

it("upgrades v1 and persists comparison thresholds under the original key", () => {
  const legacy = {
    ...second,
    entries: [
      { ...update, change: undefined, parking: "exclusive" },
      { ...second.entries[0], parking: "none" }
    ],
    checks: []
  };
  const migrated = parseBook(JSON.stringify({ mode: "demo", homes: [legacy], version: 1 }), "demo");
  expect(migrated.homes[0].entries[0].change).toBe("revision");
  expect(migrated.homes[0].checks[0]).toMatchObject({
    question: "Parking: sources disagree",
    conflict: true,
    evidenceIds: ["a1", "new"]
  });
  expect(migrated.version).toBe(2);
  const prefs = { budget: 820000, minBeds: 3 };
  expect(parseBook(persist({ ...migrated, prefs }, null), "demo").prefs).toEqual(prefs);
  expect(() => parseBook(JSON.stringify({ ...migrated, prefs: { budget: -1 } }), "demo")).toThrow();
});
it("voids an entry without erasing it and reopens the linked question", () => {
  const answered = addEntry(second, { ...update, checkId: second.checks[0].id });
  const changed = voidEntry(answered, update.id, "Wrong home");
  expect(view(changed).guide?.guide).toBeNull();
  expect(view(changed).questions).toHaveLength(1);
  expect(changed.entries.at(-1)?.voidReason).toBe("Wrong home");
});
it("prioritises checks and uses Perth Monday midnight for grouping", () => {
  const now = Date.parse("2026-12-20T15:00:00Z");
  const home = { ...second, checks: [], entries: [update], nextOpen: "2026-12-20T23:30:00+08:00" };
  expect(group(home, now)).toBe(1);
  expect(group({ ...home, nextOpen: "2026-12-21T00:00:00+08:00" }, now)).toBe(2);
  expect(group(home, now + 3600000)).toBe(2);
  expect(group({ ...home, entries: [] }, now)).toBe(0);
  expect(group({ ...home, stage: "Passed" }, now)).toBe(3);
});
it.each(["$665 000", "AUD 665\u00a0000", "$665\u202f000", "$1 665 000"])(
  "handles grouped prices in %s",
  (text) => {
    expect(amounts(text)).toEqual([text.startsWith("$1") ? 1665000 : 665000]);
  }
);
it.each(["sqm", "m²", "m2", "sq m", "SQ M"])("ignores land area in %s", (unit) => {
  expect(amounts("Land 12 500 " + unit + " $640,000 - $680,000")).toEqual([640000, 680000]);
  expect(amounts("500" + unit + " + 420 " + unit)).toEqual([]);
});
it("requires an explicit choice for a range", () => {
  const quote = "$640,000 - $680,000";
  expect(matchesGuide(quote, 640000)).toBe(false);
  expect(matchesGuide(quote, 680000, 680000)).toBe(true);
});
it("respects legacy resolutions and preserves source wording", () => {
  const entries = ["exclusive", "none", "exclusive"].map((parking, i) => ({
    ...second.entries[0],
    id: "entry-" + i,
    parking,
    quote: "Source " + i,
    resolves: i === 2 ? true : undefined
  }));
  const home = { ...second, checks: [], entries };
  const book = parseBook(
    JSON.stringify({ version: 1, mode: "personal", homes: [home] }),
    "personal"
  );
  expect(view(book.homes[0]).conflict).toBe(false);
  expect(book.homes[0].entries.map((e) => e.quote)).toEqual(entries.map((e) => e.quote));
});
it("keeps a correction out of the difference until the next actual revision", () => {
  expect(view(first).delta).toBeNull();
  expect(view(addEntry(first, update)).delta).toBe(35000);
});

it("keeps the question but excludes voided conflict evidence", () => {
  const result = view(voidEntry(first, "b5"));
  expect(result.conflict).toBe(false);
  expect(result.questions.map((q) => q.id)).toContain("parking-plan");
  expect(result.entries.some((e) => e.id === "b5")).toBe(false);
});

it("counts effective guide revisions without bridging withdrawals or counting a corrected typo twice", () => {
  const [initial, typo, correction] = view(first).guides;
  expect(guideChangeCount([initial, typo, correction, update])).toBe(2);
  expect(guideChangeCount([initial, typo, { ...correction, guide: initial.guide }, update])).toBe(
    1
  );
  expect(guideChangeCount([initial, { ...initial, guide: null, change: undefined }, update])).toBe(
    0
  );
  expect(guideChangeCount([initial, initial])).toBe(0);
});

it("keeps a voided correction target from shifting to a genuine earlier price", () => {
  const h = voidEntry(first, "b2");
  const history = priceHistory(h);
  expect(history.points.map((p) => p.kind)).toEqual(["revision", "revision"]);
  expect(history.points[0].correctedBy).toBeUndefined();
  expect(view(h).delta).toBe(15000);
  expect(guideChangeCount(history.guides)).toBe(1);
});
it("infers legacy v2 links before filtering voids and persists the target", () => {
  const old = clone();
  delete old.homes[0].entries[3].corrects;
  old.exportedAt = "2026-12-14T01:00:00.000Z";
  expect(parseBook(JSON.stringify(old), "demo").homes[0]).toEqual(first);
  old.homes[0] = voidEntry(old.homes[0], "b2");
  const migrated = parseBook(JSON.stringify(old), "demo");
  expect(view(migrated.homes[0]).delta).toBe(15000);
  expect(JSON.parse(persist(migrated, null)).homes[0].entries[3].corrects).toBe("b2");
});
it("orders backfilled prices by day and keeps a same-day withdrawal in entry order", () => {
  const old = { ...update, id: "past", day: "2026-10-01", guide: 690000, quote: "Asking $690,000" };
  const h = { ...first, entries: [update, old] };
  expect(view(h)).toMatchObject({ guide: update, prior: old, delta: 120000 });
  const withdrawn = {
    ...update,
    id: "withdrawal",
    guide: null,
    basis: undefined,
    change: undefined
  };
  expect(
    priceHistory({ ...h, entries: [withdrawn, update, old] }).current?.previous
  ).toBeUndefined();
  expect(h.entries[0]).toBe(update);
});
it.each(["b3", "b4", "b5", "c1", "missing"])("rejects invalid correction target %s", (target) => {
  const b = clone();
  b.homes[0].entries[3].corrects = target;
  expect(() => parseBook(JSON.stringify(b), "demo")).toThrow();
});
it("rejects a correction dated before its target or a link on a revision", () => {
  const b = clone();
  b.homes[0].entries[3].day = "2026-12-02";
  expect(() => parseBook(JSON.stringify(b), "demo")).toThrow();
  const invalid = clone();
  invalid.homes[0].entries[1].corrects = "b1";
  expect(() => parseBook(JSON.stringify(invalid), "demo")).toThrow();
});
it("keeps the named target across an intervening backfill", () => {
  const h = addEntry(first, { ...update, day: "2026-12-03" });
  const history = priceHistory(h);
  expect(history.current?.corrects?.id).toBe("b2");
  expect(history.points[1].correctedBy?.id).toBe("b4");
  expect(history.points[2].correctedBy).toBeUndefined();
});
it("keeps a same-amount change of price type without counting a movement", () => {
  const h = {
    ...first,
    entries: [update, { ...update, id: "new-kind", basis: "Asking price" as const }]
  };
  expect(view(h)).toMatchObject({
    guide: { basis: "Asking price" },
    delta: null,
    history: { changes: 0 }
  });
});
it.each([
  "$750,000–$800,000",
  "$750k-$800k",
  "between $750,000 and $800,000",
  "$750,000 to $800,000"
])("suppresses differences on both sides of %s", (range) => {
  const ranged = {
    ...update,
    quote: "Guide " + range + ".",
    id: "range",
    guide: 750000,
    selectedAmount: 750000
  };
  expect(isRange(ranged.quote)).toBe(true);
  const current = priceHistory({ entries: [update, ranged] });
  expect(current.current).toMatchObject({ range, delta: null });
  expect(current.changes).toBe(1);
  expect(priceHistory({ entries: [ranged, update] }).current?.delta).toBeNull();
});

it.each([
  ["0412 345 678", []],
  ["lot 12 345", []],
  ["665\u202f000", []],
  ["665\u00a0000", []],
  ["Call Sam on 0412 345 678. Offers from $700,000.", [700000]],
  ["$665 000", [665000]],
  ["665,000", [665000]],
  ["$1.2m", [1200000]],
  ["612 sqm", []],
  ["77.5万", [775000]],
  ["705k-725k", [705000, 725000]],
  ["700000 and 9,999", []],
  ["10,000", [10000]],
  ["AU$ 612 000 and AUD 715 000", [612000, 715000]]
] as [string, number[]][])("recognises monetary context in %s", (quote, expected) => {
  expect(amounts(quote)).toEqual(expected);
  expect(isRange(quote)).toBe(quote === "705k-725k");
});
it.each(["665000", "665 000", "665\u202f000"])(
  "restores a previously accepted quote %s without changing its text",
  (quote) => {
    const b = clone();
    b.homes[2].entries = [{ ...update, guide: 665000, quote }];
    const restored = parseBook(JSON.stringify(b), "demo");
    expect(view(restored.homes[2]).guide).toMatchObject({ guide: 665000, quote });
    expect(parseBook(persist(restored, null), "demo")).toEqual(restored);
  }
);

it.each(["later", "withdrawn", "missing"])(
  "normalizes a legacy correction with a %s target on save",
  (target) => {
    const e1 = {
      ...update,
      id: "e1",
      day: "2026-12-10",
      quote: "Offers from $700,000",
      guide: 700000
    };
    const e2 = {
      ...update,
      id: "e2",
      quote: "Offers from $695,000",
      guide: 695000,
      change: "correction"
    };
    const prior =
      target === "later"
        ? [e1]
        : target === "missing"
          ? []
          : [
              {
                ...e1,
                day: "2026-12-01",
                guide: null,
                change: undefined,
                basis: undefined,
                quote: "Guide withdrawn"
              }
            ];
    const raw = JSON.stringify({
      version: 2,
      mode: "personal",
      homes: [{ ...first, checks: [], entries: [...prior, e2] }]
    });
    const book = parseBook(raw, "personal");
    const expected = { ...e2, change: "revision" };
    expect(book.homes[0].entries.at(-1)).toEqual(expected);
    const saved = persist(book, null);
    expect(JSON.parse(saved).homes[0].entries.at(-1)).toEqual(expected);
    expect(parseBook(saved, "personal")).toEqual(book);
  }
);

it.each([
  "Reduced from $800,000 to $740,000",
  "Price changed from $700,000 to $750,000",
  "was $790,000, now $770,000",
  "$800k to $740k",
  "$740k–$740k",
  "INCREASED $700k to $750k",
  "Now: $700k to $750k"
])("excludes a change or non-increasing pair from ranges: %s", (quote) => {
  expect(isRange(quote)).toBe(false);
});
it.each([
  "$750,000 to $800,000",
  "$750k-$800k",
  "between $750,000 and $800,000",
  "705k–725k",
  "705k—725k",
  "Now $750,000 - $800,000",
  "From $750,000 - $800,000",
  "Price update: now $750k–$800k",
  "Was $720,000. Now $750,000 — $800,000"
])("recognizes an increasing price range: %s", (quote) => {
  expect(isRange(quote)).toBe(true);
});

it("extracts only the current range after an earlier price", () => {
  expect(priceRange("Was $720,000. Now $750,000 - $800,000")).toBe("$750,000 - $800,000");
});

it("follows a voided correction to the original figure across reload", () => {
  const corrected = addEntry(first, {
    ...update,
    quote: "Figure supplied today $774,000.",
    guide: 774000,
    change: "correction",
    corrects: "b4"
  });
  const home = voidEntry(corrected, "b4");
  const saved = persist({ ...demo, homes: [home] }, null);
  for (const h of [home, parseBook(saved, "demo").homes[0]]) {
    const { history, delta } = view(h);
    expect(history.current).toMatchObject({
      kind: "correction",
      entry: { guide: 774000, corrects: "b4" },
      corrects: { id: "b2", guide: 785000 }
    });
    expect(history.points[1].correctedBy?.id).toBe("new");
    expect(delta).toBeNull();
  }
});
