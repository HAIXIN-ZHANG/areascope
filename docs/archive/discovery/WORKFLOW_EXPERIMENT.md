> Historical. Not maintained.

# Three-property workflow experiment

Conducted 3 December 2026, Perth time. The buyer, properties, listing copy,
prices, reply and inspection note are synthetic. The links use the reserved
`.invalid` domain. They are identifiers for the exercise. No portals, public
property records, actual buyers or agents were involved in the trial.

This document reports the original comparison. The runnable replay now also
includes a second follow-up with a corrected guide and a parking disagreement.
See [the follow-up pilot](PILOT_VALIDATION.md) for the updated results and a
manual preview-and-approve walkthrough.

## Reproduce the local run

```sh
node docs/archive/discovery/experiment/replay.mjs
```

The script creates a fresh OS temporary directory and prints an exact
`--show` command for a second Node process. The output file is plain JSON.
All comparisons are projections from the same saved observations. The input
includes source text and manually reviewed structured fields. The replay has
no AI, OCR, network, attachments, plugin installation or product UI.

### Capture, analyse and compare

The buyer's one hard requirement is at least three bedrooms. The source times
below are observations in AWST. Advertised characteristics are supplied
claims, even when an extraction matches its excerpt. There are no verified
property facts in this fixture.

| Candidate      | Supplied evidence on 28 Nov at 10:00                             | Price guidance before follow-up       | Open question                           | First action                                           |
| -------------- | ---------------------------------------------------------------- | ------------------------------------- | --------------------------------------- | ------------------------------------------------------ |
| A · Maylands   | `a-listing-1`, pasted copy. 3 beds, 1 bath.                      | Unknown. Price on application.        | Price, title, floor plan and status     | Request the guide, title documents and floor plan.     |
| B · Bassendean | `b-listing-1`, fictional screenshot transcript. 3 beds, 2 baths. | AUD 760,000, offers from.             | Parking, title, floor plan and status   | Clarify parking and check room usability at the visit. |
| C · Bayswater  | `c-listing-1`, pasted copy. 2 beds, 1 bath.                      | AUD 720,000, indicative asking price. | School eligibility, planning and status | Park against the bedroom requirement.                  |

The shortlisted A and B meet the bedroom criterion on supplied evidence. C's
school proximity statement gives no enrolment information. A's price remains
null. B and C use different kinds of price guidance, which the record preserves.
Property condition, market value, final price and all-in cost remain unknown.
`cases.json` carries the buyer-supplied source strings, original link references,
observation times and field excerpts. The screenshot input was tested as a
transcript. Image parsing and PDF extraction remain unmeasured.

### Investigate, prepare and draft

| Candidate | Inspect or check                                                                                                                                    | Evidence or owner                                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| A         | Walk the advertised bedrooms, compare the layout with the floor plan if supplied, and note access and parking.                                      | Buyer observations. Obtain the supporting documents. Any title interpretation goes to a settlement agent or property lawyer. |
| B         | Confirm bedroom usability and what parking is included. Walk the outside spaces and note any visible issues with location and time.                 | Buyer notes and written reply. Refer unresolved condition or drainage questions to a suitably qualified professional.        |
| C         | If the bedroom requirement changes, obtain a floor plan and check enrolment eligibility for the actual property with the school or official lookup. | The listing proximity phrase supplies a lead. No actual address was used for the experiment.                                 |

**Initial draft for B**

> Hi, I’m interested in the Bassendean property. Could you confirm what parking is included, share the floor plan if available, and let me know the next inspection time? Thanks.

### Follow up and reopen

| B evidence ID    | Observed      | Source                                              | Result                                                                                                                                                  |
| ---------------- | ------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `b-listing-1`    | 28 Nov, 10:00 | Buyer-transcribed fictional screenshot              | “Offers from $760,000.” Retained as the earlier guidance and the source for beds and baths.                                                             |
| `b-agent-1`      | 3 Dec, 10:00  | Fictional selling agent reply supplied by the buyer | “Updated guide: offers from $785,000.” Current guidance. AUD 25,000 difference between like-for-like advertised guides.                                 |
| `b-inspection-1` | 3 Dec, 10:30  | Fictional buyer note                                | “Water was sitting on the rear patio; cause unknown.” An observation at a point in time. Cause, recurrence and professional findings remain unresolved. |

**Updated draft for B**

> Hi, thanks for the updated price guide. At the inspection I saw water sitting on the rear patio. Is there a known cause, has it happened before, and are there any drainage plans, repair records or reports you can share? Could you also confirm what parking is included? Thanks.

The buyer's next action moved from preparing for inspection to obtaining written
evidence about the patio. Parking, title, floor plan and listing status stayed
open. The price guide and patio note did not replace bedroom evidence. A and C
were unchanged. The replay rejected a duplicate, a stale observation and an
unsupported excerpt without modifying the saved file. A separate `--show`
process could reload the file and display the same next action, source history
and unknowns. Drafts and inspection preparation in this document are worked
examples. Neither draft was sent.

## Ordinary ChatGPT control

Run in the logged-out ChatGPT web interface on 3 December 2026. Two messages
in one default chat, no uploads, browsing requests, connectors or project.
The model label was not exposed in the guest interface. The challenge used
the same extracts and follow-up. The prompt gave the inspection time as “that
morning,” so minute-level fidelity for the buyer note was outside the control.

<details>
<summary>Control prompts</summary>

> I’m a Perth buyer comparing three fictional examples. I need 3 bedrooms and want to know what to check at inspection. Compare what is stated, what is missing, draft a short question to a selling agent, and tell me my next action. Please use only the following. All cases are synthetic and amounts are advertised guidance rather than sale prices or valuations. A (Maylands), listing copy observed 2026-11-28 10:00 AWST, https://example.invalid/as-a: ‘Three bedrooms, one bathroom. Price on application.’ No title documents supplied. B (Bassendean), screenshot transcribed by the buyer on 2026-11-28 10:00 AWST, https://example.invalid/as-b: ‘3 beds | 2 baths | Offers from $760,000.’ No parking shown. C (Bayswater), pasted listing observed 2026-11-28 10:00 AWST, https://example.invalid/as-c: ‘Two bedrooms, one bathroom. Indicative asking price $720,000. Close to local schools.’ No catchment evidence supplied.

> New fictional evidence for B only. At 10:00 AWST on 3 December 2026, the selling agent wrote: ‘Updated guide: offers from $785,000.’ At the inspection that morning, I noted ‘Water was sitting on the rear patio; cause unknown.’ Please update the shortlist and B’s next action. Show the previous and current price guidance with sources and dates, keep any unresolved items open, and draft a revised message. Use only this chat’s synthetic inputs and do not send anything.

</details>

| Task                           | Guest ChatGPT observed                                                                                                                                        | File-backed replay observed                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial analysis               | Correct bedroom decision for all three, guidance represented separately from value, no manufactured price for A, and useful questions.                        | Same decision inputs, hand-reviewed fields, explicit null and source IDs.                                                                          |
| Update B without repeating A/C | The second turn used only the new inputs. It kept both B guides and dates, calculated AUD 25,000, and revised the draft.                                      | Replaying only the two B observations left A/C untouched and preserved the old B event.                                                            |
| Inspect provenance             | Chat displayed both dated price entries and attributed them to screenshot and agent. Other comparison cells drew their support from the preceding transcript. | Each extracted field includes its source ID, exact supporting phrase and observation time. The current B beds still point to the older screenshot. |
| Resume                         | The same guest URL redirected to a new chat on reload. Account-backed history and Projects were not tested directly.                                          | The same JSON resumed in a new process without re-entering the three listings.                                                                     |
| Invalid updates                | No invalid-update test was included in the guest prompts.                                                                                                     | A duplicate, stale update and missing excerpt were rejected with the file intact.                                                                  |

In-session ChatGPT needed one update prompt and no repeated listings. The
file-backed method initially needed manual normalisation and reduced later
searching within a transcript. This trial measured behaviour and correctness,
not elapsed time or sustained use. The guest reopen outcome cannot establish
an advantage over a signed-in chat. Account-backed [chat history](https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt)
and [Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)
are stronger controls. Match the persistence with a saved local spreadsheet
or Markdown file and compare maintenance effort over at least two follow-ups.

## What warrants AI

Use host AI to propose field mappings from messy inputs, suggest focused
questions and draft text. Review the proposed fields and the draft. Use
deterministic filtering, comparison, maths, timestamps, missing fields,
append validation and reopen behaviour. Source type and the review decision
determine evidentiary status. A model score cannot make a claim verified.

The replay demonstrates portable record continuity and traceability under
controlled inputs. It provides no product demand, paid conversion, retention,
OCR accuracy, or cross-host installation evidence. The output justifies a
stronger structured baseline before an installation request.
