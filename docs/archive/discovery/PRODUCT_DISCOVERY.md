> Historical. Not maintained.

# Buyer Journey And Interaction Concepts

Reviewed 3 December 2026 (AWST).

The first buyer to design for is a self-directed Perth owner-occupier who
actively compares two or three established homes over several weekends.
They already know how to find listings and want to pick up each investigation
where they left off. Their recurring question is **When I revisit a home,
what do I know, where did it come from, what changed, and who can answer
the remaining questions?**

This is a desk-research journey and a set of testable hypotheses. Government and
portal sources below anchor the steps, existing features and WA-specific
requirements. Friction, timing and effort are design assumptions. No buyers
were interviewed or observed for this document.

## Buyer Segments

| Segment                                         | Decision pressure                                                                                                    | What would bring them back                                                                                        | Implication                                                                                                                                        |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| First-home buyer                                | Unfamiliar process, many new terms, uncertain purchase costs, and a short runway between an open home and a decision | The same checklist adjusted to each property, plain-language evidence labels, and a record of whom to ask         | Include as a first-wave test segment. Provide contextual explanations and direct users to their lender, settlement agent or relevant professional. |
| Family upgrading or replacing a home            | School intake, commute, functional layout, competing household priorities, and a possible sale dependency            | Compare must-haves and gaps after each inspection; retain the reasoning when another candidate appears            | Include as a first-wave test segment. Let buyers record their priorities, including times and locations relevant to their commute.                 |
| Experienced independent buyer                   | Fast filtering and evidence review across portals, with fewer process explanations needed                            | A short capture path, dated differences and a reusable follow-up routine                                          | A useful usability comparator. Keep the core flow efficient with optional explanations.                                                            |
| Cost-sensitive buyer who wants decision control | Would like practical research support while choosing which specialised services to pay for                           | A portable record that can be reviewed privately and selected extracts they can use when talking to professionals | Treat cost preference and control as motivations across segments. Test willingness to keep using the tool before testing willingness to pay.       |

Start with established houses and units. Include basic strata document
questions when the property type calls for them. A land-and-build offer adds
inclusions, quote versioning and exclusions, which the previous
[Personal V1](../PERSONAL_V1_PLAN.md) explored. Carry the evidence pattern
forward and defer that separate comparison until this loop proves useful.

## The 12-Step Journey

The walkthrough assumes an active Perth buyer who starts with their normal
portal account and ends with two to three candidates. Steps overlap and repeat.
Minutes below are rough **manual clerical work estimates** for the stated unit.
They exclude search browsing time, travel, inspection time, waiting for replies
and time spent by professionals. They are planning ranges and should be
replaced with measured observations from a buyer pilot.

| Step                             | Current tools and likely repeat work                                                                                                                                                |                             Manual effort assumption | Useful AI role and boundary                                                                                                                                                                           |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Set needs and budget          | Broker/lender, budget sheet, Moneysmart, conversation with co-buyer. Reconcile must-haves and re-enter the agreed limit when comparing properties.                                  |           20–40 min initial; 5–10 min after a change | Turn buyer-authored constraints into editable criteria and questions. The buyer supplies the budget and the lender assesses finance.                                                                  |
| 2. Browse listings               | Domain, realestate.com.au, REIWA and local agents. Search across tabs and recognise the same home under different descriptions.                                                     | 5–10 min/session in search setup, excluding browsing | Provide an entry point after the buyer selects a listing. Let the buyer confirm possible duplicates.                                                                                                  |
| 3. Save candidates               | Domain Shortlist, REA Collections, bookmarks, Notes, spreadsheets. Save a useful source excerpt, then find it again in a different app.                                             |                                    1–3 min/candidate | Suggest fields from a supplied snippet. A normal form can save a link and note with no model call.                                                                                                    |
| 4. Quickly analyse               | Reread listing and floorplan, copy asking language and features, check whether bedroom count or area refers to the same thing.                                                      |                                   5–12 min/candidate | Extract attributed claims with an exact passage or file location. Leave missing values empty and request review of ambiguities.                                                                       |
| 5. Investigate the area          | PlanWA/council, Schools Online, Transperth JourneyPlanner, maps and a visit. Reopen tabs for each property and preserve the address, date and scope checked.                        |                                  10–25 min/candidate | Suggest the relevant official checks. Summarise a supplied result with geography and observation time. A stop distance or suburb label cannot establish school eligibility or parcel planning status. |
| 6. Track risks and unknowns      | Notes, email threads and documents. Unanswered questions get mixed with second-hand claims and personal observations.                                                               |                                   5–12 min/candidate | Suggest evidence gaps and an owner for each one. Present an observation as an observation and route condition, title or contractual interpretation to the right professional.                         |
| 7. Compare candidates            | Portal saves, spreadsheets and screenshots. Normalize units, identify missing prices and check which amounts are current.                                                           |                                  8–15 min/comparison | Explain evidence-backed differences against the buyer's criteria. Align rows, label missing values and calculate simple differences deterministically.                                                |
| 8. Contact the selling agent     | Portal enquiry, email, SMS or phone. Restate which home and ask the same question when the answer is spread across a thread.                                                        |                                    3–8 min/candidate | Draft a short message using open questions and relevant supplied context. The buyer reviews, sends and records the response.                                                                          |
| 9. Prepare a viewing             | Portal inspection planner, calendar, floorplan and a checklist. Bring forward the few questions specific to this property.                                                          |                                     5–10 min/viewing | Generate a property-specific walk-through checklist from the buyer's priorities and unresolved questions.                                                                                             |
| 10. Record a viewing             | Phone Notes, voice memo, photos and messages. Reconstruct the notes later and match them to the right candidate.                                                                    |                                     5–12 min/viewing | Structure buyer-entered observations with consent and preserve the original wording. Avoid inferring a defect from a photo or note.                                                                   |
| 11. Prepare pre-offer checks     | Seller documents, Consumer Protection guidance, conveyancer or settlement agent, lender and inspectors. Assemble unresolved questions and document references for the right person. |                                   10–25 min/finalist | Produce a handoff list with the source and owner of each check. Keep legal interpretation, inspection findings, finance approval, contract clauses and offer decisions with people.                   |
| 12. Track changes and next steps | Portal alerts, agent updates, calendar reminders and manual list changes. Rebuild old guidance when the listing disappears or a new email arrives.                                  |                                       2–6 min/update | Explain changes between recorded observations. Show the prior and latest states with dates. A missing page means its status is unknown.                                                               |

Portals already meet meaningful parts of the job. Domain's saved-listing
workflow feeds its inspection planner. REA accounts keep saved properties in
Collections. An AreaScope link field earns its place only if it makes the
buyer's **next research session** easier. [Domain shortlist][domain-shortlist]
· [REA saved properties][rea-saved]

WA Consumer Protection says real estate contracts in WA have no mandatory
cooling-off period. Its contract and inspection guidance adds weight to an
early handoff of unresolved questions. Landgate identifies compulsory
information for purchases of lots in strata titles schemes. Keep a home-open
checklist, a professional inspection and a contract review as distinct tasks in
the record. [Private sale][wa-private-sale] · [Contracts][wa-contracts] ·
[Inspections][wa-inspections] · [Strata buyers][landgate-strata]

## Repeat Use And Validation

| Priority | Job and trigger                                              | Why it could repeat                                                                                           | Evidence to collect                                                                                                                                                     |
| -------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | Resume a candidate after a message, viewing or weekend       | The buyer needs a dated change, original source and next action without rereading prior chat and listing copy | Time to answer “what changed and what do I do next?” in a fresh session. Count correct fields and source-attribution errors.                                            |
| 2        | Save and normalise the next candidate that survives browsing | The format and due diligence questions would otherwise be reconstructed for each listing                      | Count pasted fields, corrections, duplicate handling and save time. Compare with a well-structured note or spreadsheet.                                                 |
| 3        | Recompare when another home appears or guidance changes      | Same comparison rows across different listing sources and different weeks                                     | Check whether unknown prices and unverified claims stay visible. Ask the buyer to explain which difference matters and trace it back.                                   |
| 4        | Prepare for a home open, then add a note and follow up       | The checklist and message can build on earlier notes and answers                                              | Check whether questions are property-specific and whether note attribution survives reopening. Test the handoff on a phone even when the primary file lives on desktop. |
| Later    | Research one official issue deeply                           | Higher consequence and less frequent. Each issue needs a reliable path to the right source or professional    | Count which references a buyer actually opens, and verify that no source implies coverage beyond its date or scope.                                                     |

Test the same three synthetic homes in normal ChatGPT, a structured
prompt plus exported record, and the minimal file-backed workflow. Give each
condition identical source text and order of updates. Include a fresh session
and both an unknown and a revised claim. Preserve time-on-task, copy/paste and
re-entry counts, subjectively hard steps, wrong attributions and whether a buyer
chooses to run a second session. If plain chat or a structured note meets the
same needs with similar effort, stop packaging work. Treat the synthetic run as
a demonstration. Repeat with an active buyer before treating any measured
result as evidence of adoption.

The model earns its role in extraction, restrained synthesis and drafting.
IDs, timestamps, field comparisons, validation, ordering, export/restore,
history and question state are deterministic operations.

## Three Interaction Directions

Open [the interactive wireframes](prototype.html) locally. Each view uses the
same synthetic Perth cases. Dollar figures are fictional listing or seller
claims. Case names are suburb labels and contain no addresses. The prototype
uses sample-only in-memory interactions.

### A. Conversational Assistant

| Aspect                     | Design                                                                                                                                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starting point and journey | In a supported desktop agent host, paste a link and excerpt or provide an authorised file. Review proposed facts and unknowns, then save. Ask to compare or prepare. In a fresh session point the host at the same private record. |
| Key interaction            | A command such as “show what changed for Bassendean” yields a dated diff, source identifiers and the next action. The host shows proposed fields before writing. A source detail or original file is opened only when needed.      |
| Core output                | For Case B in Bassendean, show AUD 785,000 in seller follow-up and the earlier AUD 760,000 listing guidance in history. Keep the rear patio drainage note attributable to the buyer. Ask an inspector to assess drainage.          |
| Data flow                  | Buyer-selected text or attachment → host extraction → user review → validated local record → deterministic comparison and history → optional model-written summary or draft.                                                       |
| Technical shape            | Shared schema and file workflow exposed through an independent skill or plugin wrapper with a structured-prompt fallback. Only enable file access in hosts that support it. Use Markdown or plain text for portable output.        |
| Strengths                  | Uses the buyer's existing AI environment and is quick to test. Supports richer and mixed inputs subject to host capabilities.                                                                                                      |
| Friction                   | Work is easy to bury in chat. Store location and permission setup must be understandable. File-backed continuation is host-dependent, and inspecting many rows in a chat works less well on a phone.                               |
| Estimated work             | 2–4 engineering days for one desktop host and the shared workflow, assuming manual intake and no published distribution.                                                                                                           |

### B. Property Research Workspace

| Aspect                     | Design                                                                                                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starting point and journey | Open the shortlist. See last activity, unanswered questions and the next action. Select two or three records to compare. Open a source, switch to history, or add a viewing note. Resume from the same shortlist after reopening. |
| Key interaction            | Compare the same rows across candidates. Source and checked-at time are one action away. Updated and superseded values remain accessible. Prioritise the buyer's criteria and remaining checks over a single score.               |
| Core interface             | Shortlist and selected-case detail, with a plain comparison grid and source/history drawer. For three columns on a phone provide a two-up comparison or a criterion-first view with all candidates visible for that row.          |
| Data flow                  | Approved records → load local snapshot → group by field and state → render evidence, comparison and questions → validated explicit update → append history.                                                                       |
| Technical shape            | Begin with a generated local report or exported Markdown view. An editable app, if earned, can reuse the current Next.js, TypeScript, Panda and Ark patterns with the same record schema and explicit backup/import.              |
| Strengths                  | Fast scan and recovery between sessions. Gives users a natural place to review source, currency, status and history. Demonstrates durable work beyond generated answers.                                                          |
| Friction                   | Another surface to open and a second data entry path if import is weak. Browser storage, local files and host output require a deliberate handoff; mobile capture and cross-device sync are separate decisions.                   |
| Estimated work             | 1–2 engineering days for a generated read-only view after the workflow exists. 5–10 additional days for an editable and tested local shortlist with comparison, history and restore.                                              |

### C. Contextual Browser Companion

| Aspect                     | Design                                                                                                                                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starting point and journey | The buyer reads a listing and intentionally opens a panel. They paste selected text or explicitly confirm copying relevant permitted content. The panel shows source, proposed fields and gaps. A save makes the approved record available in the workspace.            |
| Key interaction            | “Review pasted details” opens a preview beside the listing. The buyer sees omitted price, title/plan check and destination before confirming capture.                                                                                                                   |
| Core interface             | Listing on the left and a compact “Capture listing” panel on the right. Show scope and content before a write. If a page or permission fails, keep the original link and offer paste.                                                                                   |
| Data flow                  | User gesture → allowed page URL and/or selected content → preview → explicit approval → same validated record/export. Use the accepted core for comparisons and history.                                                                                                |
| Technical shape            | A desktop Chrome prototype can begin with active-tab access and permission review. Use a shared export/import boundary before considering extension-to-filesystem integration. Require legal and provider permission review before sending or retaining portal content. |
| Strengths                  | Minimises switching and retyping at the exact moment the buyer saves a listing. A useful experiment when capture is the dominant bottleneck.                                                                                                                            |
| Friction                   | Installation and permission prompt, browser/mobile differences, portal terms and breakage from layout changes. Market coverage and ongoing page access remain uncertain.                                                                                                |
| Estimated work             | 4–8 engineering days for an opt-in desktop Chrome proof using paste and explicit save. Store review, authorised site-specific collection and maintenance go beyond this estimate.                                                                                       |

Use A to test the full loop and borrow B's comparison and history format
for portable outputs. Advance to a standalone B surface if users repeatedly
struggle to resume and compare in their existing tools. Advance to C only if
capture is a measured recurring cost after simple paste and save. These
estimates assume one engineer and focus on the stated proofs.

Chrome documents temporary access to an active page after a user gesture
and a separate permission to render the extension's side panel.
[Active-tab permission][chrome-active-tab] · [Side Panel API][chrome-side-panel]

## Other Journey References

- ASIC Moneysmart describes buyer needs, deposit/budget, pre-approval,
  inspection, offers and settlement as distinct activities. Use its national
  flow for phase mapping and WA Consumer Protection for WA contract-specific
  guidance. [Buying a house][moneysmart]
- WA Education points families to Schools Online, the school and the
  regional education office for local-intake checks. [Public school enrolment][wa-schools]
- WA DPLH provides parcel-oriented reference mapping. Transperth's route
  result takes a starting point, destination and selected departure or arrival
  time. Store the exact question checked with its result. [PlanWA][planwa] ·
  [JourneyPlanner][transperth]

[domain-shortlist]: https://help.domain.com.au/hc/en-au/articles/360015813573-Create-and-manage-your-shortlist
[rea-saved]: https://help.realestate.com.au/hc/en-us/articles/115005199326-How-to-save-or-delete-properties-on-realestate-com-au
[moneysmart]: https://moneysmart.gov.au/home-loans/buying-a-house
[wa-private-sale]: https://www.consumerprotection.wa.gov.au/buying-property-private-sale
[wa-contracts]: https://www.consumerprotection.wa.gov.au/real-estate-contracts-sale-offer-and-acceptance
[wa-inspections]: https://www.consumerprotection.wa.gov.au/property-inspections
[landgate-strata]: https://www.landgate.wa.gov.au/strata-and-community-titles/strata-titles/learn-about-strata/resources-for-strata-buyers/
[wa-schools]: https://www.education.wa.edu.au/how-to-enrol-a-step-by-step-guide
[planwa]: https://www.planning.wa.gov.au/mapping-and-data/planwa
[transperth]: https://www.transperth.wa.gov.au/Journey-Planner/JourneyPlanner
[chrome-active-tab]: https://developer.chrome.com/docs/extensions/develop/concepts/activeTab
[chrome-side-panel]: https://developer.chrome.com/docs/extensions/reference/api/sidePanel
