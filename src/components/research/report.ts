import { view, type Home, type Mode } from "@/lib/research/book";
export function report(h: Home, mode: Mode) {
  const { guide, questions, history } = view(h);
  const kinds = new Map(history.points.map((point) => [point.entry.id, point.kind]));
  return [
    mode === "demo"
      ? "AreaScope | Fictional demonstration data"
      : "AreaScope | Personal research notes",
    h.name + " · " + h.suburb,
    h.kind + " · " + h.stage,
    h.url,
    h.nextAction ?? "",
    h.nextOpen ?? "",
    "Beds " +
      (h.beds ?? "unknown") +
      " · Baths " +
      (h.baths ?? "unknown") +
      " · Land (m²) " +
      (h.area ?? "unknown"),
    "Current guide: " + (guide?.guide ? guide.basis + " AUD " + guide.guide : "unknown"),

    "",
    "Open checks",
    ...(!guide?.guide ? ["Confirm price"] : []),

    ...questions.map((q) => (q.conflict ? "Conflict · " : "") + q.question + " · " + q.status),
    "",
    "Evidence in entry order",
    ...h.entries.flatMap((e) => [
      e.day +
        " · " +
        e.source +
        (e.voidedAt ? " · Voided " + e.voidedAt + " " + (e.voidReason ?? "") : ""),
      e.url,
      h.checks.find((c) => c.id === (e.checkId ?? e.observationFor))?.question ?? "",
      e.quote,
      e.guide !== undefined ? (e.guide ? e.basis + " AUD " + e.guide : "Guide withdrawn") : "",
      kinds.get(e.id) ?? "",
      ""
    ])
  ].join("\n");
}
