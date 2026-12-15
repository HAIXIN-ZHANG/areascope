import { today } from "./book";
import type { Book, Home, Mode } from "./book";

const base = { url: "", kind: "House", beds: 3, baths: 2, stage: "Watching" } as const;
const examples: Home[] = [
  {
    ...base,
    id: "demo-b",
    name: "14 Wattle Lane",
    suburb: "Bassendean",
    area: 412,
    stage: "Shortlisted",
    entries: [
      {
        id: "b1",
        day: "2026-11-28",
        source: "Listing",
        quote: "3 beds | 2 baths | Offers from $760,000.",
        change: "revision",
        guide: 760000,
        basis: "Offers from",
        url: ""
      },
      {
        id: "b2",
        day: "2026-12-03",
        source: "Agent",
        quote: "Updated guide: offers from $785,000.",
        change: "revision",
        guide: 785000,
        basis: "Offers from",
        url: ""
      },
      {
        id: "b3",
        day: "2026-12-03",
        source: "Inspection",
        quote: "Water was sitting on the rear patio. Cause unknown.",
        url: ""
      },
      {
        id: "b4",
        day: "2026-12-04",
        source: "Agent",
        quote:
          "Correction to yesterday’s email: offers from $775,000, not $785,000. The driveway is shared with no exclusive bay.",
        guide: 775000,
        basis: "Offers from",
        selectedAmount: 775000,
        change: "correction",
        corrects: "b2",
        url: ""
      },
      {
        id: "b5",
        day: "2026-12-04",
        source: "Document",
        quote: "The brochure says “Includes one exclusive car bay.”",

        url: ""
      }
    ],
    checks: [
      {
        id: "parking-plan",
        question: "Is the car bay exclusive?",
        evidenceIds: ["b4", "b5"],
        status: "toAsk",
        conflict: true
      },
      {
        status: "toAsk",
        conflict: false,
        id: "q1",
        evidenceIds: ["b3"],
        question: "Are there any drainage records for the rear patio?"
      },
      {
        status: "awaiting",
        askedAt: "2026-12-03",
        conflict: false,
        id: "q2",
        question: "Can you share the title and floor plan?"
      }
    ]
  },
  {
    ...base,
    id: "demo-a",
    name: "8 Paperbark Road",
    suburb: "Maylands",
    area: 285,
    baths: 1,
    kind: "Villa",
    stage: "Inspecting",
    entries: [
      {
        id: "a1",
        day: "2026-11-28",
        source: "Listing",
        quote: "Three bedrooms, one bathroom. Price on application.",
        url: "",
        guide: null
      }
    ],
    checks: [
      { status: "toAsk", conflict: false, id: "qa", question: "When is the next home open?" }
    ]
  },
  {
    ...base,
    id: "demo-c",
    name: "26 Banksia Street",
    suburb: "Bayswater",
    area: 321,
    beds: 2,
    baths: 1,
    entries: [
      {
        id: "c1",
        day: "2026-11-28",
        source: "Listing",
        quote:
          "Two bedrooms, one bathroom. Indicative asking price $720,000. Close to local schools.",
        change: "revision",
        guide: 720000,
        basis: "Indicative",
        url: ""
      }
    ],
    checks: [
      {
        status: "toAsk",
        conflict: false,
        id: "qc",
        question: "Which school intake area covers this address?"
      }
    ]
  }
];
const visitSlots = new Map([
  ["demo-b", { time: "T10:00:00+08:00", action: "Ask for the parking plan." }],
  ["demo-c", { time: "T11:30:00+08:00", action: "Check the school intake area." }]
]);

export function initial(mode: Mode): Book {
  return {
    version: 2,
    mode,
    homes:
      mode === "demo"
        ? examples.map((h) => {
            const slot = visitSlots.get(h.id);
            return slot ? { ...h, nextOpen: today() + slot.time, nextAction: slot.action } : h;
          })
        : []
  };
}

// Offer only expired fixture slots. Keep the buyer's own visits and edited times.
export function expiredDemoVisits(book: Book, day: string) {
  if (book.mode !== "demo") return [];
  return book.homes.filter(
    (h) =>
      h.stage !== "Passed" &&
      h.nextOpen &&
      h.nextOpen.slice(0, 10) < day &&
      h.nextOpen.slice(10) === visitSlots.get(h.id)?.time
  );
}
