# AreaScope product and engineering decisions

## 1. Start at the next inspection

The buyer already knows where to find listings. At a home open they need to see which question is still disputed and save an observation quickly. The phone starts with the Perth week. Desktop pairs the shortlist with evidence and comparison. The [older area explorer](archive/PRODUCT_BRIEF.md) remains separate.

## 2. Keep the quote alongside the number

A correction from $785,000 to $775,000 can look like a $10,000 discount. The buyer explicitly classifies it. A repeat amount with the same price type saves another source and leaves the previous change intact. An equal-height timeline shows order without implying a rate of change. The list stays quiet until two real changes.

## 3. Separate disagreement from progress

Asking a question does not settle two incompatible claims. A conflict flag coexists with the question's status. A linked inspection note adds context without answering the question. Resolving a conflict requires reviewing the evidence.

## 4. Use a local book with explicit recovery

Each mode has its own storage key. Validate before writing and check the loaded snapshot for stale edits. Keep the v1 key to find existing books, migrate their contents to v2 and preserve older backups. A JSON export is a manual transfer. Confirm the download before replacing data. See [recovery limits](WORKSPACE.md#data-and-recovery).

## 5. Share the implementation across entry points

The web app and two standalone files use the same UI and [domain rules](../src/lib/research/book.ts). The offline demo can run without a network connection or an account. Separate browser profiles and file locations can still have independent data.

## 6. Leave the buying decision with the buyer

Unknown prices stay unknown. Compare shows constraints and unresolved questions without estimating value or recommending a purchase. The app drafts an enquiry for the buyer to send. It has no scraping, remote model or outbound messaging dependency.

## 7. Test the benefit against an existing habit

In the [pilot](archive/discovery/PILOT_VALIDATION.md), chat and a spreadsheet also retrieved the evidence. The [two-listing trial](archive/TODO.md#two-listing-trial) includes entry time and repeat follow-ups. The trial is still proposed.
