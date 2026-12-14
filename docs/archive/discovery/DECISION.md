> Historical. Not maintained.

# AreaScope buyer assistant discovery

> **Historical decision.** A manual [buyer workspace](../../WORKSPACE.md) and
> portable demo followed on 13 December. Repeat use and the standalone AI
> plugin remain unvalidated.

Decision recorded 3 December 2026 (Perth). Owner decision surface for the next
session. [TODO](../TODO.md) records the current gate.

## Decision

**Go for a structured personal trial. No-go for building or releasing a
standalone plugin now.** The three-property experiment and the discovery work
are complete. The [follow-up pilot](PILOT_VALIDATION.md) extends the replay with
an explicit guide correction and an unresolved parking conflict. It confirms
the value of validated updates. Guest ChatGPT with a local sheet also answered
the evidence and follow-up tasks, so buyer effort and repeat use remain the
packaging gate. The current AreaScope web app stays parked.

The product hypothesis is that a self-directed buyer can reopen a shortlist
after an inspection or a new reply, see exactly what changed, and decide what
to verify next. Compare the same property across time and across a shortlist.
Keep each revision linked to its original evidence. The audience is a Perth
owner-occupier comparing two or three established homes and managing their own
inspections. Watch for different needs in first-home and upgrade buyers.

ChatGPT already produced the requested comparison, inspection questions, price
history and draft for three examples in two turns. It required no repeat of the
unchanged listings. Portals already support shortlists and some offer comparison
and AI. Australian buyer apps already cover inspections, notes and reports. An
installation earns its place only if it removes recurring reconciliation work
and gives the buyer a materially easier way to take their evidence to the next
session or a professional. The controlled experiment proves file continuity and
traceability. Demand and saved time remain unmeasured.

## Evidence and deliverables

| Area                      | Finding                                                                                                                                                             | Deliverable                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Existing assets           | AreaScope has a read-only, source-labelled prototype. SkillDock has an on-demand research skill and a Node 24 observation history utility.                          | [Repository and reuse audit](ASSET_AUDIT.md)                                           |
| Buyer journey             | Repeated jobs cluster around shortlist comparison, inspection prep, and acting on a changed listing or seller reply.                                                | [Product discovery and interaction choices](PRODUCT_DISCOVERY.md)                      |
| Market and name           | Multiple competitors already cover material portions of the workflow. Use AreaScope for the repository and **Homebuyer Fieldbook** as a working concept descriptor. | [Current competitor research and name screening](MARKET_RESEARCH.md)                   |
| Data                      | Start from buyer-supplied material and optional official source references. Access and reuse conditions vary at the source and dataset level.                       | [Data feasibility and privacy matrix](DATA_SOURCES.md)                                 |
| Hosting and compatibility | Existing AI hosts can run their own inference subject to host limits. A local plugin and a public multi-host integration are different delivery problems.           | [Architecture options A–G and official references](ARCHITECTURE_SPIKE.md)              |
| Worked trial              | Three synthetic candidates, two follow-ups, one explicit correction and an unresolved conflict. Repeatable with a local file or chat and sheet.                     | [Follow-up pilot](PILOT_VALIDATION.md) · [Original experiment](WORKFLOW_EXPERIMENT.md) |
| Interaction               | Begin with conversation and a portable workspace view. Use the browser companion concept to test capture convenience if it becomes a top pain.                      | [Interactive concept comparison](prototype.html)                                       |

## Architecture if the gate passes

Use one AreaScope core with versioned JSON import and export. Store the research
state in a private, user-chosen local folder. Expose the same core through one
standalone host package first. Start the compatibility check in the buyer's
existing desktop Work/Codex environment. Use Claude Code as a separate target
only when there is a clear need. Each host needs its own package and permissions
check. A SkillDock entry can call the same core or link to the official package
under a separate compatibility contract. The SkillDock land and market
observation store stays separate until a real migration need is shown.

Use `Candidate`, `Evidence`, `Claim` and `ResearchAction` as the domain concepts.
Keep identity stable across URLs. A claim records a field, typed value or
explicit unknown, evidence class, evidence ID, observation time and excerpt or
document locator. For a change, preserve the prior observed value and its input.
Retain evidence kind, original URL or local reference, observed time, applicable
source date and permitted excerpt. Keep the latest comparison and decision
history as projections. Version the file, validate a candidate update before
applying it, avoid accidental overwrite, and allow deliberate export and reopen.

Use host AI for extraction proposals and draft text only. The buyer approves
material fields before applying proposed observations. The compare operation,
calculations, unknown handling and revision application are deterministic.
Minimise the fields sent for inference. Local storage protects the durable copy
under the user's control. Host inference, message history and temporary files
have their own retention boundary. Reduce or omit documents and personal notes
from the model input if the buyer chooses a manual-only run.

| Inputs or result                   | Rule                                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Verified fact                      | Official or independently checked evidence with the correct identity, scope and date.                   |
| User-provided information          | Record the original source role, such as advertising, seller or buyer observation.                      |
| Derived calculation                | Show the formula and linked inputs. A change in price guidance remains a difference between guides.     |
| AI interpretation                  | Label suggestions, questions and summaries as interpretation. Keep them reviewable.                     |
| Unknown                            | Use explicit missing status. A missing price remains unknown.                                           |
| Requires professional verification | Assign the appropriate qualified reviewer when the source cannot establish the decision-critical point. |

Keep the scope Perth/WA established homes. Start from source links and pasted
text, a supplied screenshot or its transcript, and inspection notes. An
approved PDF or image can be handled by a host when supported and the buyer
agrees to share it. Put evidence, comparison for two or three cases, open
checks, inspection prep, manual status update, contact draft and follow-up in
one demonstrable loop. Defer paid data, broad suburb feeds, automatic tracking,
portal DOM capture, valuations, bidding, sending, mobile app and synchronisation.

## Next gate and conditional plan

| Step                               | Estimated effort                                                          | Outcome and acceptance                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Compare existing tools          | Half a day to set up, then two follow-ups per participant during a search | Set up an ordinary signed-in ChatGPT chat or Project with a local shortlist spreadsheet or Markdown log. Use column headings `candidate`, `field`, `value`, `source`, `observed at`, `unknown or next action`. Compare this with the file-backed shape using the same cases. Recruit three active Perth buyers for directional evidence, or record a personal-only finding if no participants are available.                                  |
| 2. Decide                          | Half a day                                                                | Measure time for a cold reopen and single-candidate update, repeated entry, retrieval of exact source/date and what remains open. Proceed only if at least two of three buyers use it through two follow-ups and choose it over the structured baseline, with a target of one fewer correction/re-entry or at least two minutes saved per update and zero lost prior observations. Treat this as a proposed threshold, not a market estimate. |
| 3. Prototype one host if warranted | Two to three focused days, excluding approval and participant time        | Package one independently installed skill or plugin around the existing core contract. Verify clean-profile loading, allowed folder access, proposal review, one append and cold reopen. Exercise a blocked write, stale edit and human prompt before any external data handoff. Keep the file-only path usable.                                                                                                                              |
| 4. Check whether to expand         | One short research round                                                  | Consider a second host, SkillDock adapter or workspace only when a repeat user asks for it. Test the adapter with the same fixture and no duplicate store. A public product needs a tested distribution route, portal terms review, buyer privacy decisions and stronger demand.                                                                                                                                                              |

If an existing chat plus a structured file performs comparably, close the plugin
track. Keep the prompts, data-source reference and repeatable portfolio demo.
If buyers struggle only with initial capture, first test paste, share and
manual link handoff before any browser extension. If the host cannot access
the folder within acceptable permission and retention constraints, keep the
manual handoff and stop work on that host.

The portfolio story is a synthetic end-to-end trace: capture three candidates,
inspect exact source evidence, update one listing after inspection, keep the
history, restore in a new process, and explain the build decision against
ordinary chat. The discovery deliverables and file-backed replay are already
demonstrable. Host installation, agent extraction quality, genuine buyer use
and later product engineering remain evidence to earn.

## Verification scope

The repository gate covered formatting, lint, types, 33 Jest tests and the
static production build. The existing Playwright configuration has no test
specs. The standalone concept passed simulated DOM interaction checks. Browser
layout was not checked because the managed environment blocked native browser
launch and local file preview. The experiment's cold reopen was checked in a
separate Node process.
