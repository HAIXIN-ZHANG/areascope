# AreaScope buyer workspace

This guide covers the local web app and the two standalone HTML files.

## Product decision

A buyer can receive a correction and a contradiction in the same email. A seller's agent explicitly corrected an earlier guide in our fictional example. The brochure still described parking differently. Keeping both documents allows a buyer to ask the next question without treating the most recent message as proof.

The [original pilot](archive/discovery/PILOT_VALIDATION.md) found that a chat and a saved spreadsheet could also retrieve the evidence. This release explores the additional value of reviewing the actual fields before saving, rejecting mismatches and reopening a durable local record. The next step is a trial with buyers using fictional listings.

## Surfaces

| Entry                                               | Purpose                                                                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/` and `dist/AreaScope.html`                       | Personal shortlist. Use the same browser profile and location each time.                                       |
| `/demo` and `dist/AreaScope-Demo.html`              | Three fictional homes. The standalone demo has no navigation into personal mode. Reset affects only demo data. |
| `node docs/archive/discovery/experiment/replay.mjs` | Reproducible synthetic CLI experiment. Its JSON format is separate from the browser backup.                    |

[The live demo](https://haixin-zhang.github.io/property-tracker/) serves the standalone demo from main. Use fictional records only. When Today has no visits and the original sample slots have passed, **Move demo visits to today** updates those dates on request and keeps the evidence. **Reset** asks before discarding demo edits and takes phone users back to Today.

The portable build embeds React, the same workspace components, and Panda styles. It does not copy data from a browser. Only share the clean demo file. Do not include backups, screenshots of private records or exported reports. The offline files run by opening them in a browser with JavaScript enabled. Some email or cloud previews block scripts.

## From viewing to follow-up

- Add a property and its suburb. Beds, baths, land, status, a listing URL, the next visit in Perth time and a next action are editable details. They are buyer-entered and do not have revision history. A guide entered at creation generates a separate manual source. The optional note retains its own wording.
- Use **Add evidence** for a new observation. Save only material you have permission to keep. Enter the source, source date, excerpt or note, and an optional link. The original files stay with the buyer.
- **Update price** checks a whole-dollar AUD guide against the text. For a correction with several amounts, select the intended one explicitly. The check establishes a numeric match only. A buyer still needs to read the source and choose the right amount and guide type. For a range, choose one amount and retain the entire original quote. Keep unsupported formats in notes. Withdrawal returns the guide to unknown.
- Source dates determine the current guide. Same-day updates retain entry order. Backfilling an older quote changes history only. A withdrawal breaks the sequence. A correction points to the current source. Voiding that source makes the correction a regular revision. The original text remains in evidence.
- The same amount and price type add evidence only. A different price type creates a new point. No numeric difference is shown across types, corrections or ranges. Choose one endpoint to track and keep the complete range on the price card.
- For space-grouped amounts include a currency marker such as `$665 000`. Without a currency or multiplier, use comma grouping for amounts of at least 10,000. Earlier saved amounts remain readable.
- Link up to two sources to a question. Selecting two marks a conflict. After copying an enquiry you can mark the questions as asked. A conflict stays visible while awaiting a reply. Marking the full draft keeps existing enquiry dates. Resolving it requires reviewing an answer. A linked inspection observation leaves the question open.
- On mobile, Today shows visits for the selected Perth weekday, Shortlist groups homes and Checks brings together open questions. If no visit is booked for the day, look for later visits this week and pending checks.
- Add a check, record its answer with evidence, or reopen it. The editable English enquiry uses only this property's open questions. It does not send messages. The language switch changes UI labels and leaves source material as supplied.
- **Compare** uses up to three active homes. It remembers budget and bedroom thresholds locally. It does not rank purchases, estimate market prices, verify title rights or diagnose building defects.

## Data and recovery

`src/lib/research/book.ts` derives the current view from the evidence list and validates the complete workspace before storage or restore. The web and CLI share amount matching in `claims.mjs`. Parking-specific checks remain in the CLI experiment. Demo fixtures live in `demo.ts`. The CLI checks a content hash. The browser compares the stored snapshot with the last loaded version at save time and uses Web Locks when available. Without Web Locks two truly simultaneous writes can still race. Reload a stale tab before editing.

The web and portable versions have independent local storage. Schema v2 uses the existing `areascope:book:v1:<mode>` keys. Reading a v1 backup preserves quotes, treats historical prices as revisions and converts unresolved parking disagreements into linked checks. A successful write stores v2. This is browser storage, not encrypted storage or a separate user account. Anyone with access to the same profile may be able to read the records. No listing scraper, external AI call, cloud sync, telemetry service or automated email delivery is part of the workspace. Following a source link opens the external site.

Use **Data & backup** after important changes. Check the download before choosing **Saved**. Only this confirmation updates the local export time and clears the edit count. **Not saved** or closing the dialog leaves both unchanged. A reminder appears after five edits before the first backup, then after ten edits or more than seven days. The same confirmation applies when exporting before a restore. If edits remain unexported, a separate warning precedes the restore preview. Save a JSON backup outside the repository before moving a file, changing origin or clearing browser data. Import into the same mode. A restore checks the version, mode, IDs, field types, amounts, URLs and answer references before asking to replace all current records. Cancel to keep the original. If a stored value fails validation, download the raw recovery copy before restoring. Browser limits may apply before the application limits of 500 properties and four million JSON characters.

## Verification

Run `pnpm check` followed by `pnpm e2e` with the locked packages and Playwright Chromium available. The browser suite exercises the production server on loopback port 3187 and the generated portable files. The portable build uses the esbuild version already present through Panda in the pnpm lockfile. A clean checkout must include the synthetic experiment under `docs/archive/discovery/experiment` for the CLI regression tests.

For future product evaluation, compare the same tasks against a spreadsheet plus chat. Include the time spent entering evidence. Record correct retrieval of the old quote, unresolved items and repeat preference over two follow-ups. Keep buyer data private.
