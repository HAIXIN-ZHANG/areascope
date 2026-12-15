# Did the price really drop by $10,000?

**AreaScope · Independent project · Perth, Western Australia**

[Try the fictional demo](https://haixin-zhang.github.io/property-tracker/) · [Source code](../src/components/research/) · [Verification](VERIFICATION.md)

A buyer has ten minutes before the next home open. Yesterday the agent quoted $785,000. Today the agent says $775,000 and adds that the driveway is shared. The brochure promises an exclusive parking bay. What should the buyer ask at the door?

I built AreaScope around that moment. In this fictional example the agent explicitly corrected the earlier figure. There is no evidence the seller reduced the price. The parking question still needs an answer.

## How the scope changed

| Stage                                                          | What I learnt                                                                                                                                                          | What I changed                                                                                             |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Suburb explorer](archive/PRODUCT_BRIEF.md)                    | Some data sources needed access or licensing I hadn't established. A sample dashboard could look more authoritative than the data justified.                           | I retired the explorer and made the buyer's own records the starting point.                                |
| [Three-home experiment](archive/discovery/PILOT_VALIDATION.md) | A spreadsheet and a fresh chat recovered the original quote and spotted the parking conflict too. My early prototype even calculated a misleading −$10,000 difference. | I moved the decision about what the new quote means into the review step.                                  |
| [Inspection notebook](WORKSPACE.md)                            | A buyer can ask a question and still have two incompatible answers on file.                                                                                            | I separated follow-up status from conflicting evidence. The phone surfaces the question at the next visit. |

## One email, two decisions

In the [demo](https://haixin-zhang.github.io/property-tracker/), open **14 Wattle Lane**. On a phone, choose **Open visit** first.

1. **Select the crossed-out $785,000.** The original email is still there. The buyer explicitly classified $775,000 as a correction. A later genuine revision to $780,000 would show a $5,000 increase. Saving another source at the same price leaves the last real change intact.
2. **Ask about the car bay.** Copy the draft and mark the question as asked. The row now shows both **Conflict** and **Awaiting reply**. No message is sent. A buyer can add an inspection note without settling the dispute.

The hard part was keeping history meaningful after edits. Sorting by date alone would let a backfilled email change which quote was corrected. I store a reference to the original entry. When a buyer voids an intermediate correction, the [price history logic](../src/lib/research/book.ts) follows the chain back to the surviving source. [Regression tests](../src/lib/research/book.test.ts) cover both cases.

## One workspace, two ways to run it

![Next.js and standalone HTML share the bilingual React workspace, domain rules and local storage. Only the fictional HTML is deployed to Pages.](media/architecture.svg)

I kept Next.js from the original web prototype. For the narrower product, a [small build script](../scripts/portable.mjs) also bundles the same interface and rules into two self-contained HTML files. That let me ship an offline notebook without maintaining another UI or operating a server. The hosted demo serves the tested fictional file. The personal file starts empty.

That choice has a cost. A note saved on a laptop won't appear on a phone automatically. Users move records with an unencrypted JSON backup. The [storage hook](../src/components/research/use-book.ts) queues writes and checks for newer data inside a Web Lock where available. Without locks, two simultaneous writes can still race. [Recovery tests](../tests/e2e/shortlist.spec.ts) check older backups, damaged records, stale tabs and cancelling a restore with unsaved changes.

One failure only showed up on a return visit. Saving the demo also saved the dates of both fictional inspections. The next day, the phone opened on an empty schedule. Resetting brought the visits back but erased the visitor's notes. The [new action](screenshots/return-visit.png) moves expired sample slots to today on request. I tested this across a Perth week boundary with a linked note in both builds.

## What I changed after shipping

For [v1.0.0](https://github.com/HAIXIN-ZHANG/property-tracker/releases/tag/v1.0.0) I manually uploaded the two files and checked the downloads byte for byte. Picking the wrong file was an avoidable risk. [CI](../.github/workflows/ci.yml) now runs the production app and offline browser tests, checks file sizes and retains the exact pair with SHA-256 hashes. The [release workflow](../.github/workflows/release.yml) verifies the commit and files before an explicit publication step. I [rehearsed verification](https://github.com/HAIXIN-ZHANG/property-tracker/actions/runs/49350062726) without publishing a second version.

## The open question

Does keeping a structured notebook save enough effort at the next inspection to justify entering the data? The pilot used fictional records. The automated five-home journey checks whether the workflow still works after code changes. Buyer demand remains untested. My next test would compare entry time, correct recall of the original quote and missed follow-ups against ordinary notes after a week. If both approaches work equally well, I would simplify data entry before adding features.
