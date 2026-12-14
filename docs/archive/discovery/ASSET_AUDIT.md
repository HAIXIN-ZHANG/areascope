> Historical. Not maintained.

# Existing asset audit

Audited 3 December 2026 (Perth). Both local checkouts and their GitHub `main`
branches were reviewed. The newer upstream changes were documentation-only.

| Repository | Local code reviewed                                                                                             | GitHub main checked                                                                                             | Relevant changes upstream                                                                                                                                                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AreaScope  | [`3048e05`](https://github.com/HAIXIN-ZHANG/property-tracker/tree/3048e05dc3e1d07dabc08b48d9690efef225bbbd)     | [`ae6d032`](https://github.com/HAIXIN-ZHANG/property-tracker/tree/ae6d03269a4777a1a8f750f2e173d75f08671e38)     | [README](https://github.com/HAIXIN-ZHANG/property-tracker/blob/ae6d03269a4777a1a8f750f2e173d75f08671e38/README.md) and [TODO](https://github.com/HAIXIN-ZHANG/property-tracker/blob/ae6d03269a4777a1a8f750f2e173d75f08671e38/docs/archive/TODO.md) park the web app and prioritize the manual buyer trial. |
| SkillDock  | [`0420e3c`](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/tree/0420e3cf2bea5d0771304e4dbec541d50f7c6516) | [`d40cde3`](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/tree/d40cde38d46ee4c99f183746af6fd14a3aa438c8) | The repository README, property-helper README and [roadmap](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/docs/roadmap.md) record the worked example and standalone-first trial.                                                                      |

The local SkillDock checkout already contained uncommitted changes. The audit
left that checkout untouched. All runtime checks used synthetic data.

## AreaScope web prototype

| Capability                        | What exists                                                                                                                                                                                                                                                         | Reuse decision                                                                                                                                                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Area search and detail            | Next.js routes for the home screen, five sample Perth/WA suburbs, sample opportunities, and `/data-sources`. The search filters the static list and the detail routes consume `mockAreaProvider`. Live, Invest and Build switch which sample context is emphasized. | Preserve as a runnable reference. If a shortlist UI earns its place, reuse the app shell, Panda CSS tokens, layout patterns, and locale setup.                                                                                                             |
| Opportunity and provenance        | `AreaOpportunity` has display-price text, area and three sample buyer workflow statuses. Optional sources, assumptions and checklists have a sample-aware UI. An empty `SourceProvenancePanel` renders an explicit empty state and provider warnings.               | Reuse the visible empty state and source-link components if needed. A durable candidate record needs stable identity, evidence per claim, observation time, revision and buyer actions. The display-price string and sample statuses cannot provide these. |
| Providers                         | `ProviderResult`, `ProviderAdapter` and the registry introduce source readiness and honest failures. Domain returns `access_pending`. ABS and WA Police return `mapping_pending` even for queries that supply IDs because importers are unimplemented.              | Keep boundaries and failure semantics in the legacy app. Link to approved sources during the trial. Add a live adapter only after a repeated buyer task requires it and its fields, permissions, and mapping are proven.                                   |
| Evidence and extraction contracts | `SourceDocument`, `ExtractedField`, `ExtractionRun` and `MarketSignalSnapshot` are TypeScript shapes. The inherited UI shows source, caveats, availability and missing dependencies. There is no runtime OCR, model call, ingestion pipeline or claim review flow.  | Carry forward source identifiers, capture time, missing fields, and review-state concepts. Keep provider readiness separate from the evidence class of an individual claim.                                                                                |
| Area and market context           | Static area/market exhibits, formula prerequisites, an external Market Brief link list, and provider-geography placeholders. No listing search feed, valuation, or working area import.                                                                             | Reuse the geographic caveats and small source reference lists when they answer a candidate-specific question. Preserve the older market and map plans as references.                                                                                       |
| Persistence and shortlist         | Browser `localStorage` persists only `areascope-locale`. Saving candidates, inspection notes, comparison, next actions, versioned backup/restore, and reopening a prior shortlist were never implemented.                                                           | Preserve the Personal V1 rules for unknown costs and double counting as domain guidance. Treat its browser-storage plan as parked.                                                                                                                         |

Local references include [routes](../../../src/app), [mock provider](../../../src/lib/providers/mock-area-provider.ts),
[data contracts](../../../src/lib/data-contracts.ts), [opportunity types](../../../src/lib/areas.ts),
[source panel](../../../src/components/source-provenance-panel.tsx),
[locale storage](../../../src/components/i18n-provider.tsx), and the parked
[Personal V1 plan](../PERSONAL_V1_PLAN.md).

### Historical source checks

The [feasibility review](../DATA_FEASIBILITY_REVIEW.md) reports successful Domain
`GET /v1/me` authentication and an account-side Listings Management sandbox.
It records buyer-facing listing, location, property and valuation packages as
approval-gated. The audit did not use any credentials or make live requests.
PropTrack remains a separate commercial candidate in the prototype records.

The earlier data review inspected an ABS WA SA2 DataPack, WA Police crime XLSX, WA
Education schools XLSX, Transperth GTFS, and Data WA locality/planning
metadata. The [validation matrix](../DATA_VALIDATION_MATRIX.md) distinguishes
file inspection from usable field-to-area mapping. The
[WA schools proof](../STAGE_2_5_OPEN_DATA_PROOF.md) is a plan for Ellenbrook.
A school location is evidence of location, and a catchment claim needs its
own current source. ABS SA2, localities and postcodes describe distinct
geographies. These findings justify candidate-specific links and caveats,
with no new data pipeline required for the trial.

## SkillDock Property Search

[The skill](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/skills/skilldock-property-search/SKILL.md)
is a standalone instruction file with `agents/openai.yaml` metadata. It accepts
buyer purpose, geography, home/land route, priorities and price rules. The
current request overrides private defaults for the run. It asks for decisive
missing inputs, searches on demand if the host can, distinguishes active and
unconfirmed candidates, and returns linked/date-stamped comparisons. It
already handles advertised versus total cost, official address-level evidence,
uncertain risks, and permission to act.

Optional private Markdown under the configured data root contains user
preferences, historical notes and dated run summaries. Those summaries are
free-form and maintained on request. They are useful context for a later run.
There is no structured candidate record, shared schema with the SQLite helper,
automatic write, deterministic history, data store dependency, or portable
attachment flow in the skill artifact.

The skill appears in the standalone installer catalog. The property skill
materializes from its two source files. The existing Codex and Claude
marketplace builder names only English and Updates. The SQLite tool lives in
a separate source directory and is absent from the property skill artifact.
The asset can run as a prompt on a compatible host. This audit establishes a
local install plan and leaves native loading, actual behavior, mobile and
cloud support unverified. See the [catalog](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/scripts/catalog.ts),
[plugin builder](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/scripts/build-plugins.ts),
and [cross-agent setup](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/docs/cross-agent.md).

## Perth Property Intelligence helper

The [CLI source](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/perth-property-intelligence/cli.ts)
uses Node 24's built-in SQLite with zero third-party runtime dependencies. A
person or a separate AI workflow manually supplies a JSON snapshot.

| Operation                        | Current behavior and boundary                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `import DB SNAPSHOT`             | Requires a UTC `observed_at`, at least one `lot` or `market` observation, a stable key supplied by the importer, HTTP(S) source URL, source date, and enumerated status. It validates declared numbers, dates and duplicate keys. Source-date and URL validation check format. The record still needs verification of what its source actually says.                                                                                                                                              |
| Revision protection              | Stores the original JSON with a SHA-256 fingerprint and structured observation rows in one `BEGIN IMMEDIATE` transaction. Rejects any record with a timestamp at or before the latest same `kind` + `key`, aborting the whole batch. Triggers reject in-database updates and deletes. Later records preserve earlier rows. The behavior is stale-write rejection and append-only storage. An older observation is not automatically backfilled, and the user still owns file backup and deletion. |
| `latest DB` and `history DB KEY` | `latest` selects one latest observation per `kind` + `key`. `history` selects by key across kinds and orders by observation time. An observation has a source and its supplied status. Missing rows or unresolved URLs do not establish sale, withdrawal or a new price.                                                                                                                                                                                                                          |
| `model INPUT`                    | Sums explicit numeric costs and shows upgrade gap before mortgage payout and cash required after payout. It models user-supplied scenarios and has no tax lookup, affordability decision, market valuation, inclusion/exclusion registry or unknown-cost report. Omitted optional cost items contribute nothing to the subtotal, so the model needs a separate missing-input treatment if reused for comparisons.                                                                                 |
| Lifecycle                        | Manual file import/query and manual backup guidance. No scheduled collector, listing research UI, generic home candidate, per-field evidence or conflicts, checklists, inspection notes, enquiry drafts, portable versioned workspace export, or bridge to the skill's Markdown history.                                                                                                                                                                                                          |

The helper is useful for dated lot and market observations. A migration is
unnecessary for the trial. If buyers need prior history later, design an
explicit read-only import. Map each legacy record to its original provenance
and preserve raw dates and declared status, with unresolved fields left open.
A key or an advertised status alone is insufficient to establish identity
across different portals.

## Reuse and ownership

| Overlap today                                                                                                                                                                                                         | Keep or reuse                                                                                                                                                                                                                                                | Ownership if the workflow earns a build                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Both repositories describe properties, price, status, provenance and uncertainty. The web app displays sample opportunities, the skill generates narrative research, and the helper persists lot/market observations. | Keep the three working assets in place. Reuse the skill's evidence and scope rules, the helper's validated/stale-write/immutable-history pattern, and the app's familiar source display.                                                                     | Define one versioned, portable buyer-workspace contract in AreaScope for user-chosen candidates, observations, individual claims, follow-ups and inspection notes.                                                           |
| The old web plan proposes a compare view and the SkillDock skill already compares in prose. The helper calculates explicit cost scenarios.                                                                            | Reuse the planned side-by-side decision shape and the rule that unknown amounts stay unknown. Evaluate total-cost arithmetic as a separate feature only if a buyer repeatedly needs it.                                                                      | One deterministic comparison projection should read the approved record. A host can explain trade-offs, draft questions or propose extraction without owning the stored state.                                               |
| SkillDock's shared packaging scripts are already a useful pattern. Neither repository contains a shipped buyer plugin.                                                                                                | Reuse portable skill metadata and build-time manifest generation patterns, including the SkillDock [MIT notice](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/LICENSE) if substantial source is copied. | AreaScope owns the single buyer-workflow core. Publish one versioned distribution later, with host-specific packaging and an optional SkillDock entry point that delegates to it. Keep only one copy of private buyer state. |

No duplicate runnable buyer-workspace implementation was found. The overlap
is in prompts, reference contracts and plans. Avoid creating a web shortlist
and a plugin shortlist with separate schemas. Keep data and calculations
portable between host adapters. Do not make either project's private data
directory a dependency of the other.

### Directions to park

- Leave the original market dashboard, maps, national data pipelines, and
  WA schools importer parked. Revisit one source only if buyer research reveals
  a recurring, high-value question the source can actually answer.
- Leave buyer-facing listing feeds, mass collection, automatic status watches,
  and paid comparable-data dependencies outside the buyer trial.
- Leave cloud storage, queues, independent model serving, plugin marketplaces,
  and automated enquiry sending outside the trial. The reusable asset today is
  the research process and its durable evidence trail.

## Verification and portfolio evidence

| Evidence checked on 3 December 2026                                                                | Result                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AreaScope `pnpm run test --runInBand` with Node 24.14.1 and pnpm 9.15.0                            | 33 Jest tests passed across eight suites. Coverage is for the prototype data/status, providers, links, and locale. Production build and browser behavior are outside these focused checks.                                                                                                                                            |
| AreaScope `pnpm e2e --list`                                                                        | Playwright is configured, with zero test files discovered. There is no existing shortlist browser suite.                                                                                                                                                                                                                              |
| SkillDock `node --test perth-property-intelligence/tests/*.test.ts` with Node 24.14.1              | Four tests passed. The CLI test exercises commands from another working directory against a temporary database, with atomic stale-batch rejection, raw preservation, validation, history and cost-model tests. Node emitted the SQLite experimental warning.                                                                          |
| SkillDock installer dry run, property skill only, explicit temporary Codex and Claude destinations | Both install plans resolved. No skill was installed into either host and no private SkillDock path was opened.                                                                                                                                                                                                                        |
| SkillDock property behavioral fixtures                                                             | The prepared `property-override` and `property-evidence` cases cover scope overrides and unsupported flood clearance. Reviewed as specifications, with no live model replay claimed here. See the [eval corpus](https://github.com/HAIXIN-ZHANG/codex-extensions-lab/blob/d40cde38d46ee4c99f183746af6fd14a3aa438c8/evals/cases.json). |

A portfolio reviewer should be able to follow a small synthetic scenario from
source to decision, then reopen the record in a fresh session and see one
updated finding alongside its prior version. Demonstrate source traceability,
a missing price, a disputed claim, a buyer-approved update and a draft that
stays with the buyer. A later plugin claim should cite an actual host invocation
over the same fixture and show that the exported record works independently.
