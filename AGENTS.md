# AreaScope agent guide

AreaScope is a local-first notebook for Perth home buyers. Keep the inspection, price evidence and follow-up workflows usable in the web app and portable files.

## Before editing

Read [the buyer workflow](docs/WORKSPACE.md), [decisions](docs/DECISIONS.md), [design handoff](docs/reviews/DESIGN_CHANGES_REPORT.md) and [contribution guide](CONTRIBUTING.md). Earlier area research and experiments are in [the archive](docs/archive/). Retain the synthetic CLI replay and its tests.

## Development

- Write repository documentation and code comments in English. Keep English and Chinese interface labels in sync. Preserve original source wording.
- Use Panda CSS semantic tokens and recipes. Prefer native accessible controls or Ark UI. Check phone, tablet and desktop layouts.
- Keep demo and personal data isolated. Use fictional fixtures and fresh browser profiles. Never include real backups, listings, budgets or messages in artifacts.
- Preserve validation, v1 recovery, stale-tab protection and offline operation. Keep provider experiments separate. Do not introduce accounts, scraping, AI services or sync.
- Check the actual product before claiming support. Distinguish local tests, real-device checks and hosted runs.

## Verification

Run `pnpm check` and then `pnpm e2e`. The latter exercises the production app and portable files. Follow the [PR checklist](.github/pull_request_template.md).
