> Historical. Not maintained.

# Shortlist follow-up pilot

Run 3 December 2026 (Perth) with the existing three synthetic properties. The
4 December timestamps are deliberately fictional. The trial checked how an
independent buyer can pick up existing research after receiving a new reply.

## Runnable prototype

Run from the AreaScope repository with Node 22 or later:

```sh
node docs/archive/discovery/experiment/replay.mjs
```

The replay exercises both follow-ups and prints a command that opens the saved
shortlist in a new process. It compares all three candidates and shows the
Bassendean evidence changes and an unsent sample agent draft. To review and
approve the second follow-up yourself, start at the first-follow-up checkpoint:

```sh
trial_dir=$(mktemp -d)
trial=docs/archive/discovery/experiment/replay.mjs
changes=docs/archive/discovery/experiment/follow-up-2.json

node "$trial" --init "$trial_dir/shortlist.json"
node "$trial" --show "$trial_dir/shortlist.json" as-b
node "$trial" --preview "$trial_dir/shortlist.json" "$changes"
```

Read the new excerpts and unresolved parking claims. Use the review token
printed by the preview to approve that exact update, then start another `--show`
process. `--show` accepts `as-a`, `as-b` or `as-c` for source detail.

```sh
node "$trial" --apply "$trial_dir/shortlist.json" "$changes" YOUR_REVIEW_TOKEN
node "$trial" --show "$trial_dir/shortlist.json" as-b
```

This is a local trial harness for reviewed synthetic data. Intake starts with
structured fields and the buyer-supplied transcript. The existing
[research policy](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/main/skills/skilldock-property-search/SKILL.md)
informed the source, date and unknown-field rules. A model can help prepare the
observation JSON by handoff. The program has no model connection, installation,
portal access or automated outreach. The draft and inspection review are sample
outputs. Real records require a separate storage and permissions trial.

## Tasks and results

| Check                           | Existing chat and local sheet                                                                                                                                                               | File-backed prototype                                                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Update 1                        | Guest ChatGPT compared A/B/C from the sheet, attributed $760,000 and $785,000 guides, kept the cause of patio water unknown and drafted a follow-up.                                        | Appended the agent's guide and buyer observation, preserving A and C.                                                                                                                                     |
| Update 2 in a fresh session     | With the saved rows pasted into a new guest chat, ChatGPT returned all three guides, the exact $785,000 excerpt, date and source ID, and identified unresolved parking and patio questions. | Applied the explicit $775,000 correction to the guidance field. Kept both older guides, both parking claims, and the buyer observation.                                                                   |
| Retrieve exact evidence         | The local sheet retained candidate IDs, dated sources and excerpts. The chat identified the requested earlier evidence when supplied the rows.                                              | Reopening in a new process recovered the timeline, source types, raw excerpts and open items without supplying the old rows to a model.                                                                   |
| Review and duplicate protection | A plain TSV reader accepted an intentionally duplicated row in a scratch copy. A workbook could add validation or the buyer could review it manually.                                       | Preview left the file intact. Applying required a matching token for both the saved state and proposed batch. Wrong token, repeated event, stale event and missing excerpt were rejected without a write. |
| Re-entry and actual time        | The operator appended only new rows. No old candidate fields were typed again. A fresh guest conversation took one paste of saved rows.                                                     | Only new observations were supplied at each update. No buyer task time was measured.                                                                                                                      |

The control used two actual guest ChatGPT chats with no attachments, search or
connectors. Both were given the same source records. The second opened a new
chat and pasted the saved rows with the correction and competing brochure claim.
The answer described the December 3 guide as explicitly corrected, kept the
November guide as historical, and left parking and the patio cause open. Its
draft retained both issues. No guest conversation was reused as a durable store.

An independent dry run built the local baseline from 13 initial rows, appended
3 rows at each follow-up, and recovered 19 rows in a fresh process. The
[same sheet in CSV format](experiment/baseline.csv) can be opened in a spreadsheet.
Rows 1–13 are the initial state, excluding the header. Rows 14–16 are follow-up

1. Rows 17–19 are follow-up 2. Duplicating the last data row and reopening the
   copy in a plain CSV reader provides the duplicate control. The operator also
   asked text-only models to resume from the exported rows. They recovered the
   same evidence, while their ordering of suggested actions varied.

For another chat run, ask the model to use only the supplied rows and the
three-bedroom minimum. Ask it to give the prior and current price guides with
source IDs, quote the original $785,000 evidence, keep both sides of the parking
disagreement, and draft one unsent question. Retain guide type, distinguish
buyer observation from diagnosis, and preserve all other open checks.

### What the fixture establishes

| Case           | Evidence state after reopening                                                                                                                                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A · Maylands   | Advertising says 3 beds and 1 bath. Price is unknown.                                                                                                                                                                                                                                                  |
| B · Bassendean | $760,000 listing screenshot, $785,000 agent reply, $775,000 agent correction. Guide difference of −$10,000 calculated from the last two guides. The shared driveway and exclusive car bay claims conflict. The observation of water and its unknown cause are separate from professional verification. |
| C · Bayswater  | Advertising says 2 beds and 1 bath. Indicative asking price is $720,000. Proximity wording remains an advertising claim. Catchment eligibility is unknown.                                                                                                                                             |

All property claims in the table are **synthetic supplied information**.
The guide difference is a **derived calculation**. Chat's proposed next
actions and drafts are **AI interpretation** for buyer review. A **verified
fact** would require applicable independent evidence, which was absent from
this fixture. The parking entitlement and patio cause remain open for
confirmation and professional review as appropriate.

## Decision

The prototype enforces record integrity that the plain sheet leaves to the
buyer. The chat-and-sheet baseline also reproduced the buyer-facing outcome.
There is no measured saving in buyer time or re-entry, and no real-buyer
retention, signed-in Project test, or native plugin workflow result. Continue
with the runnable trial and keep packaging gated. A signed-in Project may
reduce the sheet handoff further. [ChatGPT Projects documentation](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)
