import { priceRange, matchesStoredGuide, type ParkingType } from "./claims.mjs";

export const kinds = ["House", "Apartment", "Townhouse", "Villa", "Land", "Other"] as const;
export const stages = ["Watching", "Inspecting", "Shortlisted", "Passed"] as const;
export const sources = ["Listing", "Agent", "Inspection", "Document", "Note"] as const;
export const bases = ["Offers from", "Asking price", "Indicative", "Other guide"] as const;
export type Mode = "personal" | "demo";
export type Evidence = {
  id: string;
  day: string;
  source: (typeof sources)[number];
  quote: string;
  url: string;
  guide?: number | null;
  basis?: (typeof bases)[number];
  selectedAmount?: number;
  change?: "correction" | "revision";
  corrects?: string;
  observationFor?: string;
  checkId?: string;
  voidedAt?: string;
  voidReason?: string;
};
export type Check = {
  status: "toAsk" | "awaiting" | "resolved";
  conflict: boolean;
  evidenceIds?: string[];
  id: string;
  question: string;
  answerId?: string;
  askedAt?: string;
};
export type Details = {
  nextOpen?: string;
  nextAction?: string;
  updatedAt?: string;
  priceAskedAt?: string;
  name: string;
  suburb: string;
  url: string;
  kind: (typeof kinds)[number];
  stage: (typeof stages)[number];
  beds: number | null;
  baths: number | null;
  area: number | null;
};
export type Home = Details & { id: string; entries: Evidence[]; checks: Check[] };
export type Preferences = { budget?: number; minBeds?: number };
export type Book = {
  version: 2;
  exportedAt?: string;
  changesSinceExport?: number;
  prefs?: Preferences;
  mode: Mode;
  homes: Home[];
};
export const uid = () => crypto.randomUUID();
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Australia/Perth" }).format(new Date());
export const money = (n: number) => "$" + n.toLocaleString("en-AU");
export function safeUrl(url: string) {
  if (url === "") return true;
  try {
    const parsed = new URL(url);
    return /^https?:\/\//i.test(url) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}
// Resolve legacy links in insertion order before filtering voids or sorting by source date.
function linkedEntries(entries: Evidence[]) {
  let last: Evidence | undefined;
  return entries.map((entry) => {
    if (entry.change === "correction" && entry.corrects === undefined)
      entry =
        !last || last.guide === null || last.day > entry.day
          ? { ...entry, change: "revision" }
          : { ...entry, corrects: last.id };
    if (entry.guide !== undefined) last = entry;
    return entry;
  });
}

type PricePoint = {
  entry: Evidence;
  kind: "revision" | "correction" | "withdrawal";
  corrects?: Evidence;
  correctedBy?: Evidence;
  previous?: Evidence;
  range?: string;
  delta: number | null;
};

export function priceHistory(home: Pick<Home, "entries">) {
  const linked = linkedEntries(home.entries);
  // Links point backwards in entry order. A voided correction can still
  // lead to its source, but a voided revision ends the chain.
  const targets = new Map<string, Evidence>();
  for (const entry of linked) {
    if (!entry.voidedAt) targets.set(entry.id, entry);
    else if (entry.corrects) {
      const source = targets.get(entry.corrects);
      if (source) targets.set(entry.id, source);
    }
  }
  // Stable sort keeps the original order for updates on the same day.
  const guides = linked
    .filter((e) => !e.voidedAt && e.guide !== undefined)
    .sort((a, b) => a.day.localeCompare(b.day));
  const targetFor = (entry: Evidence) => (entry.corrects ? targets.get(entry.corrects) : undefined);
  const corrections = new Map<string, Evidence>();
  for (const entry of guides) {
    const source = targetFor(entry);
    if (source) corrections.set(source.id, entry);
  }
  let prior: PricePoint | undefined;
  let changes = 0;
  const points: PricePoint[] = guides.map((entry) => {
    const corrects = targetFor(entry);
    const correctedBy = corrections.get(entry.id);
    const range = entry.guide ? priceRange(entry.quote) : undefined;
    const previous = prior?.entry;
    const amount = entry.guide;
    const delta =
      amount &&
      previous?.guide &&
      !corrects &&
      !range &&
      !prior?.range &&
      previous.basis === entry.basis &&
      previous.guide !== amount
        ? amount - previous.guide
        : null;
    const point: PricePoint = {
      entry,
      kind: !amount ? "withdrawal" : corrects ? "correction" : "revision",
      corrects,
      correctedBy,
      previous,
      range,
      delta
    };
    if (!amount) prior = undefined;
    else if (!correctedBy) {
      if (previous && previous.guide !== amount) changes++;
      prior = point;
    }
    return point;
  });
  return { points, changes, guides, current: points.at(-1) };
}
export function guideChangeCount(guides: Evidence[]) {
  return priceHistory({ entries: guides }).changes;
}
export function view(home: Home) {
  const entries = home.entries.filter((e) => !e.voidedAt);
  const history = priceHistory(home);
  const { guides, current } = history;
  const guide = current?.entry;
  const activeIds = new Set(entries.map((e) => e.id));
  const questions = home.checks
    .filter((c) => c.status !== "resolved")
    .map((c) =>
      c.conflict && c.evidenceIds?.some((id) => !activeIds.has(id)) ? { ...c, conflict: false } : c
    )
    .sort((a, b) => Number(b.conflict) - Number(a.conflict));
  const conflict = questions.some((q) => q.conflict);
  const count = Number(!guide?.guide) + questions.length;
  const awaiting =
    questions.filter((q) => q.status === "awaiting").length +
    Number(!guide?.guide && !!home.priceAskedAt);
  return {
    entries,
    history,
    guides,
    guide,
    prior: current?.corrects ?? current?.previous,
    delta: current?.delta ?? null,
    conflict,
    questions,
    count,
    awaiting,
    toAsk: count - awaiting
  };
}
export function enquiry(home: Home, only?: Check) {
  const { guide, questions } = view(home);
  const lines = only
    ? [only.question]
    : [
        ...(!guide?.guide ? ["Could you confirm the current price guide?"] : []),
        ...questions.map((q) => q.question)
      ];
  return lines.length
    ? [
        "Hi,",
        "",
        "I’m following up on " +
          home.name +
          ", " +
          home.suburb +
          ". Could you help with the following questions?",
        "",
        ...lines.map((q) => "• " + q),
        "",
        "Thanks."
      ].join("\n")
    : "";
}
export function addEntry(home: Home, entry: Evidence): Home {
  const current = priceHistory(home).current?.entry;
  if (entry.change === "correction")
    valid(
      entry.corrects && entry.corrects === current?.id && current.guide && entry.day >= current.day
    );
  return {
    ...home,
    ...(entry.guide !== undefined && (!current || entry.day >= current.day)
      ? { priceAskedAt: undefined }
      : {}),
    entries: [...home.entries, entry],
    checks: home.checks.map((c) =>
      c.id === entry.checkId ? { ...c, status: "resolved", answerId: entry.id } : c
    )
  };
}

function valid(value: unknown): asserts value {
  if (!value) throw Error("Invalid research record");
}
function shape(obj: unknown, keys: string) {
  valid(
    obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.keys(obj).every((key) => keys.split(" ").includes(key))
  );
}
function string(value: unknown, max: number, optional = false) {
  valid(typeof value === "string" && value.length <= max && (optional || value.trim()));
}
function isInt(value: unknown, limit: number) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= limit;
}
export const maxBytes = 4_000_000;
export function parseBook(raw: string, mode: Mode): Book {
  valid(raw.length <= maxBytes);
  const data = JSON.parse(raw) as Book;
  const legacy = (data as { version?: unknown })?.version === 1;
  shape(
    data,
    legacy ? "version mode homes" : "version mode homes prefs exportedAt changesSinceExport"
  );
  if (data.exportedAt !== undefined)
    valid(
      typeof data.exportedAt === "string" &&
        new Date(data.exportedAt).toISOString() === data.exportedAt
    );
  if (data.changesSinceExport !== undefined)
    valid(isInt(data.changesSinceExport, Number.MAX_SAFE_INTEGER));

  if (data.prefs !== undefined) {
    shape(data.prefs, "budget minBeds");
    const { budget, minBeds } = data.prefs;
    valid(budget === undefined || isInt(budget, 9999999999));
    valid(minBeds === undefined || isInt(minBeds, 100));
  }
  valid(
    (data.version === 2 || legacy) &&
      data.mode === mode &&
      Array.isArray(data.homes) &&
      data.homes.length <= 500
  );
  const used = new Set<string>();
  function id(value: string) {
    valid(typeof value === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(value) && !used.has(value));
    used.add(value);
  }
  for (const h of data.homes) {
    shape(
      h,
      "id name suburb url kind stage beds baths area entries checks" +
        (legacy ? "" : " nextOpen nextAction updatedAt priceAskedAt")
    );
    if (h.nextAction !== undefined) string(h.nextAction, 120);
    if (h.nextOpen !== undefined)
      valid(
        typeof h.nextOpen === "string" &&
          /^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d:00\+08:00$/.test(h.nextOpen) &&
          validDay(h.nextOpen.slice(0, 10))
      );
    for (const day of [h.updatedAt, h.priceAskedAt]) if (day !== undefined) valid(validDay(day));
    id(h.id);
    string(h.name, 120);
    string(h.suburb, 80);
    string(h.url, 2048, true);
    valid(safeUrl(h.url));
    valid(kinds.includes(h.kind) && stages.includes(h.stage));
    valid([h.beds, h.baths].every((v) => v === null || isInt(v, 100)));
    valid(h.area === null || isInt(h.area, 1000000000));
    valid(Array.isArray(h.entries) && Array.isArray(h.checks));
    const checks = new Set<string>();
    for (const c of h.checks) {
      shape(c, "id question answerId" + (legacy ? "" : " askedAt status conflict evidenceIds"));
      if (c.askedAt !== undefined) valid(validDay(c.askedAt));
      if (!legacy) {
        valid(
          typeof c.conflict === "boolean" &&
            c.status === (c.answerId ? "resolved" : c.askedAt ? "awaiting" : "toAsk")
        );
        if (c.evidenceIds !== undefined)
          valid(
            Array.isArray(c.evidenceIds) &&
              c.evidenceIds.length <= 2 &&
              new Set(c.evidenceIds).size === c.evidenceIds.length
          );
        if (c.conflict) valid(c.evidenceIds?.length === 2);
        if (c.answerId !== undefined) valid(typeof c.answerId === "string" && !!c.answerId);
      }
      id(c.id);
      checks.add(c.id);
      string(c.question, 300);
    }
    const answers = new Map<string, string>();
    const fingerprints = new Set<string>();
    const earlier = new Map<string, Evidence>();
    if (!legacy) h.entries = linkedEntries(h.entries);
    for (const e of h.entries) {
      shape(
        e,
        "id day source quote url guide basis selectedAmount checkId" +
          (legacy ? " parking resolves" : " voidedAt voidReason observationFor change corrects")
      );
      if (e.voidedAt !== undefined) valid(validDay(e.voidedAt));
      if (e.voidReason !== undefined) {
        valid(e.voidedAt);
        string(e.voidReason, 300);
      }
      id(e.id);
      string(e.quote, 6000);
      string(e.url, 2048, true);
      valid(safeUrl(e.url));
      valid(validDay(e.day));
      valid(sources.includes(e.source));
      if (e.guide != null) {
        valid(isInt(e.guide, 9999999999) && e.guide > 0 && e.basis && bases.includes(e.basis));
        valid(e.selectedAmount === undefined || e.selectedAmount === e.guide);
        valid(matchesStoredGuide(e.quote, e.guide, e.selectedAmount));
      } else valid(e.basis === undefined && e.selectedAmount === undefined);
      if (legacy) {
        const old = e as LegacyEntry;
        valid(old.parking === undefined || ["none", "exclusive", "unknown"].includes(old.parking));
        valid(
          old.resolves === undefined ||
            (old.resolves === true && old.parking && old.parking !== "unknown")
        );
      } else {
        valid(
          e.guide == null
            ? e.change === undefined
            : e.change === "revision" || e.change === "correction"
        );
        if (e.change === "correction") {
          const target = e.corrects && earlier.get(e.corrects);
          valid(target && target.guide && e.day >= target.day);
        } else valid(e.corrects === undefined);
        earlier.set(e.id, e);
        if (e.observationFor !== undefined) valid(checks.has(e.observationFor) && !e.checkId);
      }
      if (e.checkId !== undefined) {
        valid(checks.has(e.checkId));
        if (!e.voidedAt) answers.set(e.id, e.checkId);
      }
      const signature = legacy
        ? JSON.stringify([fingerprint(e), (e as LegacyEntry).parking, (e as LegacyEntry).resolves])
        : fingerprint(e);
      valid(!fingerprints.has(signature));
      fingerprints.add(signature);
    }
    const refs = new Set(h.entries.map((e) => e.id));
    for (const c of h.checks) if (c.evidenceIds) valid(c.evidenceIds.every((id) => refs.has(id)));
    for (const c of h.checks) valid(c.answerId === undefined || answers.get(c.answerId) === c.id);
  }
  return legacy ? parseBook(JSON.stringify(migrateV1(data)), mode) : data;
}
type LegacyEntry = Evidence & { parking?: ParkingType; resolves?: boolean };
type LegacyHome = Omit<Home, "entries" | "checks"> & {
  entries: LegacyEntry[];
  checks: Pick<Check, "id" | "question" | "answerId">[];
};
export function migrateV1(data: { mode: Mode; homes: LegacyHome[] }): Book {
  const used = new Set(
    data.homes.flatMap((h) => [h.id, ...h.entries.map((e) => e.id), ...h.checks.map((c) => c.id)])
  );
  let index = 0;
  return {
    version: 2,
    mode: data.mode,
    changesSinceExport: data.homes.length ? 1 : 0,
    homes: data.homes.map((h) => {
      const checks: Check[] = h.checks.map((c) => ({
        ...c,
        conflict: false,
        status: c.answerId ? "resolved" : "toAsk"
      }));
      let yes: string | undefined, no: string | undefined;
      const entries = h.entries.map(({ parking, resolves, ...e }) => {
        if (resolves) {
          yes = undefined;
          no = undefined;
        }
        if (parking === "exclusive") yes = e.id;
        if (parking === "none") no = e.id;
        if (e.guide != null) e.change = "revision";
        return e;
      });
      if (yes && no) {
        let id;
        do {
          id = "legacy-conflict-" + index++;
        } while (used.has(id));
        checks.unshift({
          id,
          question: "Parking: sources disagree",
          status: "toAsk",
          conflict: true,
          evidenceIds: [no, yes]
        });
      }
      return { ...h, entries, checks };
    })
  };
}
function validDay(day: string) {
  return (
    typeof day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
export function voidEntry(home: Home, id: string, reason?: string): Home {
  return {
    ...home,
    entries: home.entries.map((e) =>
      e.id === id && !e.voidedAt ? { ...e, voidedAt: today(), voidReason: reason || undefined } : e
    ),
    checks: home.checks.map((c) =>
      c.answerId === id
        ? { ...c, status: c.askedAt ? "awaiting" : "toAsk", answerId: undefined }
        : c
    )
  };
}
export function upcoming(home: Home, now = Date.now()) {
  return home.stage !== "Passed" && !!home.nextOpen && Date.parse(home.nextOpen) >= now;
}
export function group(home: Home, now = Date.now()) {
  if (home.stage === "Passed") return 3;
  if (view(home).count) return 0;
  const day = 86400000,
    perth = now + 8 * 3600000;
  const nextMonday =
    (Math.floor(perth / day) + 7 - ((new Date(perth).getUTCDay() + 6) % 7)) * day - 8 * 3600000;
  return upcoming(home, now) && Date.parse(home.nextOpen!) < nextMonday ? 1 : 2;
}
export function fingerprint(e: Evidence) {
  return JSON.stringify([
    e.day,
    e.source,
    e.quote.trim(),
    e.url,
    e.guide === undefined ? "unchanged" : e.guide,
    e.basis,
    e.observationFor,
    e.checkId,
    e.voidedAt ? e.id : undefined
  ]);
}
export const keyFor = (mode: Mode) => "areascope:book:v1:" + mode;
export function persist(book: Book, previous: string | null) {
  const key = keyFor(book.mode);
  const raw = JSON.stringify(parseBook(JSON.stringify(book), book.mode));
  valid(raw.length <= maxBytes);
  if (localStorage.getItem(key) !== previous) throw Error("stale");
  localStorage.setItem(key, raw);
  return raw;
}
