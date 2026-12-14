# AreaScope implementation report

15 December 2026 · Local branch `closeout/home-open-notebook`

The notebook is usable locally with synthetic demo data or an empty personal workspace. The public default branch still contains the earlier project. This report records local verification. Hosted CI and public release remain pending. The closeout section records the fixes following independent review.

## Delivery history

| Phase | Outcome                                                                                                                                                               |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Preserved domain rules, UI, portable build, regression tests and original discovery work.                                                                             |
| 1     | Removed house illustrations, put price and questions first, and introduced shared Panda styling.                                                                      |
| Scope | Kept the showcase prompt update separate from implementation.                                                                                                         |
| 2     | Added visits, quicker notes, mobile navigation, backup warnings and explicit price updates.                                                                           |
| 3     | Hardened price parsing and conflict handling, retained the chosen day and kept mobile Save reachable. The v2 data model and UI landed together across phases 2 and 3. |
| 4     | `AI_PHASE=NO`. No model calls, accounts or new service dependency.                                                                                                    |
| 5     | Preserved the trial, updated CI and repository guidance, separated historical documents and retained the CLI experiment.                                              |
| 6     | Generated the media, verified share metadata and made the five-home journey repeatable. Desktop quick capture has its own space below the scrolling details.          |

The [design handoff](DESIGN_CHANGES_REPORT.md) maps the 18 later decisions to Figma and implementation. It supersedes the initial sidebar, mobile Compare tab and scaled sparkline. The [timeline](../../src/components/research/timeline.tsx) uses up to three level points. An earlier corrected figure has a hollow struck mark, spoken correction and no connecting line. The compact view needs two effective changes. A withdrawal breaks continuity. The browser test checks the accessible name `$785,000 corrected to $775,000, 3 Dec`.

## Original review findings

| Finding                                | Status    | Evidence and limits                                                                                                                                                                                                               |
| -------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1 Untracked workspace                 | fixed     | Source, tests, build scripts and docs are tracked on the local branch. No push or deployment.                                                                                                                                     |
| P2 Visual hierarchy                    | fixed     | Illustrations removed. Desktop uses navigation, list and details. Mobile opens on Today. Price appears above y = 400 in the 390 × 844 visit test.                                                                                 |
| P3 Parking-only model                  | fixed     | A question can cite two sources on any topic. The buyer chooses the sources. An observation can be linked without closing the question.                                                                                           |
| P4 Entry friction                      | fixed     | Notes and questions save directly. Price changes and disputed answers require a review. Manual fields still take time.                                                                                                            |
| P5 Inspection planning                 | fixed     | Perth dates, next action and a selectable week sit alongside unresolved work.                                                                                                                                                     |
| P6 Incorrect evidence and passed homes | fixed     | Voiding retains the quote. Passed homes leave the default list and comparison.                                                                                                                                                    |
| P7 Portability                         | partially | Export reminders, preview, cancellation and recovery are covered. Transfer remains manual and downloads cannot be confirmed by the app.                                                                                           |
| P8 Fragmented navigation               | fixed     | Earlier research remains separately accessible with a route back to the shortlist.                                                                                                                                                |
| P9 Documentation                       | fixed     | Current workflow, decisions and contribution instructions are separated from the [historical research](../archive/). Older review snapshots use the paths from their original revisions.                                          |
| P10 Delivery details                   | partially | CI now includes browser workflows locally. Parsing, visible property statistics and Panda styles are covered. No Git identity changes, history edits or cleanup of unrelated local directories. Hosted results remain unverified. |

## Data continuity

The storage key remains `areascope:book:v1:<mode>`. The payload version is 2. [parseBook and migrateV1](../../src/lib/research/book.ts) validate the old shape, convert it and validate the result again. The next successful write persists v2. Earlier numerical guides default to revision. Existing answers become resolved. Outstanding opposing parking claims become a linked conflict. The original evidence remains available.

New records separate `change` (correction or revision), question status and conflict. Visits, actions, voids, observation links, comparison preferences and export state live in the book. Confirmation of a saved download writes `exportedAt` and resets `changesSinceExport`. A cancelled restore leaves the book intact. Backups are unencrypted. Clearing a browser profile without a backup can lose work. Without Web Locks simultaneous edits can still race.

## Initial verification

`pnpm check` passed formatting, lint, type checking, 76 Jest tests in 10 suites and the production build with 20 static pages. `pnpm e2e` passed 20 Chromium tests, including browser recovery, the offline builds, sharing metadata and the measured journey. The browser run printed a Node colour-environment warning. The production build produced no missing metadata base warning.

The [12-step Chromium scenario](../../tests/e2e/buyer-journey.spec.ts) runs in an empty personal browser context with five synthetic homes. It enters three prices, leaves two unknown, records two dated agent updates, links competing parking claims, saves a visit note, compares homes, passes one, drafts and records a reply, reloads two simulated weeks later and transfers all five records to a fresh context. No enquiry is sent.

**The scenario can be completed within 40 clicks.** The helper counts explicit button, radio, checkbox and disclosure clicks. It records field entry, status selection and file input separately. Clock changes, page reloads and opening a clean profile are harness setup. The flow now includes confirmation of the download. Available sources are expanded by default when adding a question. The test attaches the activation log.

## Initial media baseline

Run `pnpm showcase` with the locked packages and Playwright Chromium available. It builds the app and captures the real fictional demo on loopback at a fixed Perth date. No third-party imagery, extra packages or system ffmpeg installation. `SHOWCASE_EXTRAS=NO` throughout. The dark composition changes only the background.

| Asset                                              | Dimensions               |   Bytes |
| -------------------------------------------------- | ------------------------ | ------: |
| [Desktop](../screenshots/shortlist.png)            | 2880 × 1800              |  358300 |
| [Mobile](../screenshots/today.png)                 | 1170 × 2532              |  190205 |
| [Chinese desktop](../screenshots/shortlist-zh.png) | 2880 × 1800              |  352433 |
| [Light frame](../media/showcase.png)               | 2400 × 1350              |  697106 |
| [Dark frame](../media/showcase-dark.png)           | 2400 × 1350              |  653581 |
| [Open Graph](../../public/og.png)                  | 1200 × 630               |   79588 |
| [Video poster](../media/demo-poster.png)           | 1280 × 800               |  135828 |
| [WebM recording](../media/demo.webm)               | 1280 × 800, 64.2 seconds | 3121271 |

From the end of Phase 5 to Phase 6, `dist/AreaScope-Demo.html` went from 337029 to 337427 bytes and `dist/AreaScope.html` from 337033 to 337431 bytes. Both grew by 398 bytes (0.12%), below the 5% limit. The timeline had already shipped in the design changes before this baseline. Neither HTML file includes the share image. The generated files stay outside version control.

The [README](../../README.md) links the poster to the WebM. For inline playback the owner can upload the video in GitHub's editor and use the resulting user-attachments URL, or convert a copy to GIF. No video was uploaded. Both relative image tags and absolute tags with a reserved example origin were verified locally.

## Release boundaries

- The [active default branch rule](https://github.com/HAIXIN-ZHANG/property-tracker/rules/29483624) requires a PR and resolved threads, prevents deletion and force pushes, and allows a solo maintainer to merge. No bypass entries. GitHub cleans up merged head branches. Confirm the job names on a real PR before making status checks mandatory.
- The public About text describes the existing sample explorer and notebook in development. Update it after merging. Check author attribution and historical local paths before publication. No push, deployment or Git configuration change was made.
- The phone test reduces Chromium to 390 × 400 while editing. A physical iPhone Safari keyboard check remains open. This is the partial item in the design report.

## Closeout fixes

### Phase 0 baseline

At the start of closeout on `closeout/home-open-notebook` the only untracked file was the supplied closeout prompt. The index and tracked files were clean. `pnpm check` passed 76 Jest tests in 10 suites and `pnpm e2e` passed 20 Chromium tests. The generated demo and personal HTML files measured 337427 and 337431 bytes respectively.

### Independent review fixes

Run the named tests with the existing Jest or Chromium suite. Parameterised titles are listed by their shared prefix.

| ID  | Status  | Regression test                                                                                                                          |
| --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| H1  | done    | voiding the correction target restores the real change across reload                                                                     |
| H2  | done    | backfill keeps the current guide and orders dated points after reload                                                                    |
| M2  | done    | public review files exclude private drafts and personal identifiers                                                                      |
| M3  | partial | README offers a browser download and a local WebM poster without localhost links. The release asset is pending.                          |
| M4  | done    | navigation hit targets at 390px and 1280px                                                                                               |
| L1  | done    | recognises monetary context in %s and restores a previously accepted quote %s without changing its text                                  |
| L2  | done    | suppresses differences on both sides of %s and a buyer can flag conflicting sources on any topic and preserve a manual guide             |
| L3  | done    | keeps a same-amount change of price type without counting a movement                                                                     |
| L4  | done    | same price adds evidence and preserves the last real delta and explicit correction strikes the earlier amount without a delta            |
| L5  | done    | phone question actions stay above quick capture after scrolling                                                                          |
| L6  | done    | whole drafts keep original question and price follow-up dates                                                                            |
| L7  | done    | backup due after five edits clears only on confirmed download and export before restore waits for confirmation and cancel keeps the book |
| L8  | done    | backup due after five edits clears only on confirmed download                                                                            |
| L9  | done    | tablet details fully replace the list and return to it                                                                                   |

### Local test runs

| Phase | `pnpm check` Jest tests | `pnpm e2e` Chromium tests |
| ----- | ----------------------: | ------------------------: |
| 0     |                      76 |                        20 |
| A     |                      91 |                        22 |
| B     |                     108 |                        22 |
| C     |                     108 |                        26 |
| D     |                     108 |                        29 |
| E     |                     110 |                        29 |

All listed runs passed. The final check includes 11 Jest suites, formatting, lint, type checking and a production build with 20 static pages. The [browser suite](../../tests/e2e/) covers the v1 50-home restore, malformed data, stale tabs, cancelled restores, mode isolation and disconnected demo. The [legacy replay](../../tests/replay.test.ts) and its fixture files are unchanged.

### Reading existing data

- The storage key and payload version remain unchanged. The only new stored field is optional `Evidence.corrects`. New corrections must reference the current guide. Validation checks that the target belongs to this home, came earlier in the entries array, contains a positive amount and has a source date no later than the correction.
- For older v2 records without a link, the reader looks back in original entry order to the nearest entry with a defined guide, including voided entries. It resolves links before filtering and persists them on the next write. Missing, withdrawn or later-dated inferred targets result in a revision without a link. The archive of evidence keeps its entry order.
- The [price history](../../src/lib/research/book.ts) sorts active prices and withdrawals by source date, then by insertion order. Existing books with backdated input may show a different current price or delta. A voided target with no surviving source turns the correction into an effective revision. The demo then shows $775,000 and +$15,000. A withdrawal breaks comparison. A changed basis or a range on either side suppresses a numeric difference.
- Unmarked space-grouped amounts, including narrow non-breaking spaces, are excluded from new suggestions. Previously saved quotes retain their original wording and are validated against the older token rules when necessary. The earlier narrow-space test is split between strict input and backup recovery. The range test now asserts the full range and absence of a delta.
- The JSON file includes its creation timestamp. Local export metadata changes only after **Saved** for that snapshot. Dismissing the question leaves the previous metadata untouched. Browser code cannot independently verify a saved file.

### Artifact checks

The larger navigation targets changed the captured surfaces. `pnpm showcase --keep-og` captured the production demo again. The price-card content of the social crop did not change, so the original share image was retained. The final WebM decodes at 1280 × 800 for 64.24 seconds.

| Path                                | Phase 0 bytes | Final bytes |
| ----------------------------------- | ------------: | ----------: |
| `docs/screenshots/shortlist.png`    |        358300 |      358280 |
| `docs/screenshots/shortlist-zh.png` |        352433 |      352436 |
| `docs/screenshots/today.png`        |        190205 |      189980 |
| `docs/media/showcase.png`           |        697106 |      696622 |
| `docs/media/showcase-dark.png`      |        653581 |      652871 |
| `docs/media/demo-poster.png`        |        135828 |      135843 |
| `docs/media/demo.webm`              |       3121271 |     3060413 |
| `public/og.png`                     |         79588 |       79588 |
| `dist/AreaScope-Demo.html`          |        337427 |      340512 |
| `dist/AreaScope.html`               |        337431 |      340516 |

Both HTML files grew by 3085 bytes, about 0.91% each, within the 5% budget. The generated files and local review material are ignored. The tracked tree contains only the two public reports in the review directory. Removing drafts from the current tree does not remove them from earlier commits.

### Owner actions and remaining verification

1. Decide whether to prepare sanitised release history before publication. Phase F is report-only with `HISTORY_PREP=NO`. Existing authorship and prior snapshots remain intact. No configuration change, history rewrite, push, deployment, release or remote settings change was performed during these fixes.
2. Open a PR and confirm both **Check** and **Browser workflows** pass on GitHub before making them required. Local tests cannot establish hosted results.
3. After merging, update About to describe the notebook.
4. Create a GitHub Release and attach `AreaScope-Demo.html` and `AreaScope.html` under those exact names. Verify the README download in a clean browser. The link is pending publication.
5. Upload the WebM through the GitHub web editor and use its user-attachments URL for inline playback. The poster currently links to the repository file.
6. Upload `public/og.png` in repository Settings under Social preview.
7. On a physical iPhone in Safari, open an inspection, bring up the keyboard, focus the source link and tap **Save note**. Chromium viewport tests cannot verify the device keyboard.
8. Invite real buyers to try the workflow with fictional homes and observe whether they can retrieve evidence and follow up again without assistance.

## Final review fixes

Local verification on 15 December 2026 used fictional homes. The storage keys, v2 payload and backup format are unchanged. No dependency was added.

| Task | Change and coverage                                                                                                                                                                               | Jest or Chromium test titles                                                                                                                                                                                                 |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | A missing, withdrawn or later-dated inferred target becomes a revision on read and is saved on the next write. Explicit links still require a valid source.                                       | `normalizes a legacy correction with a %s target on save`, `rejects a correction dated before its target or a link on a revision`, `a backdated legacy correction does not block the personal book`                          |
| 2    | Only increasing pairs with supported separators and no change marker qualify as ranges. The quoted reduction to $740,000 shows −$20,000 against the stored $760,000.                              | `excludes a change or non-increasing pair from ranges: %s`, `recognizes an increasing price range: %s`, `a quoted reduction shows the delta against the stored guide`                                                        |
| 3    | A voided intermediate correction leads back to the original $785,000 source. The $774,000 correction has no delta. Voiding the original revision still restores +$15,000 in the two-step example. | `follows a voided correction to the original figure across reload`, `voiding a middle correction keeps the original corrected figure`, `voiding the correction target restores the real change across reload`                |
| 4    | Escape and quick-note save restore focus. Adding the first home replaces the opener, so focus moves to the main heading.                                                                          | `modal focus returns to the opener or the replacement heading`                                                                                                                                                               |
| 5    | Both Add controls, restore and the language buttons have at least 44 × 44 CSS pixels on phones. The visible language labels occupy 28 × 22 each.                                                  | `navigation hit targets at 390px`, `navigation hit targets at 1280px`                                                                                                                                                        |
| 6    | After copying a fully asked draft, the earliest outstanding date replaces the action. The test includes the price question and verifies English and Chinese for a single question.                | `an awaiting question shows its original date instead of a repeat action`, `whole drafts keep original question and price follow-up dates`                                                                                   |
| 7    | Open the source picker for any positive number of active entries. Hide it when none remain.                                                                                                       | `evidence links open for a single source and disappear after voiding it`, `a buyer can flag conflicting sources on any topic and preserve a manual guide`, `five-home buyer journey survives a two-week return and transfer` |

### Assertions and verification

No existing assertion was removed or relaxed. In the three-source conflict test the old click on **Link evidence** would now close the picker. It was replaced with checks for the visible disclosure, all three checkboxes and a visible source before selection. Navigation and whole-draft tests gained assertions. The new legacy test filters out the framework's empty route announcer, rejects any alert with text and verifies the stored revision after a write.

Each task passed `pnpm check` before commit. Jest passed 113 tests after task 1, 125 after task 2 and 126 in 11 suites after each remaining task. The final check also passed formatting, lint, types and the production build. `pnpm e2e` passed 35 Chromium tests against the production server and portable files. The five-home journey used 40 activations, matching the unchanged limit of 40.

### File sizes in bytes

| File                           | Before |  After |
| ------------------------------ | -----: | -----: |
| `dist/AreaScope-Demo.html`     | 340512 | 342378 |
| `dist/AreaScope.html`          | 340516 | 342382 |
| `docs/screenshots/today.png`   | 189980 | 189993 |
| `docs/media/showcase.png`      | 696622 | 696099 |
| `docs/media/showcase-dark.png` | 652871 | 653163 |

`pnpm showcase --keep-og` refreshed the three images containing the phone header. Both desktop screenshots (358280 and 352436 bytes), the poster (135843) and the share image (79588) stayed byte-identical. The desktop recording covers the same steps. The original WebM (3060413 bytes) was kept to avoid replacing it for a recording timing difference.
