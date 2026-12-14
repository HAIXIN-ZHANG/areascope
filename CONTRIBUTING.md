# Contributing to AreaScope

Start with the [buyer workflow](docs/WORKSPACE.md) and [design changes](docs/reviews/DESIGN_CHANGES_REPORT.md). The area explorer and earlier data research are retained as historical context.

## Make one change easy to review

1. Branch from the latest `main`. Describe the buyer task or engineering risk the change addresses.
2. Use fictional homes in tests, screenshots and issue reports. Keep personal backups, agent messages, listing links and provider exports out of Git.
3. Keep the personal and demo workspaces separate. Check the same flow in the web app and the portable build.
4. Open a pull request against `main`. Include reproduction steps, verification results and any checks that still need a device. Resolve review discussions before merging.

## Implementation

- Use strict TypeScript and Panda CSS. Prefer native controls or Ark UI for keyboard interaction. Check both English and Chinese labels.
- Keep price and question rules in [the domain layer](src/lib/research/book.ts). Record evidence and keep unknown values explicit.
- For schema changes, test reading an older backup, rejecting invalid references and cancelling a restore without modifying storage.
- Keep the portable build self-contained. Run the offline test with the browser disconnected. Do not add real data, accounts, scraping or external requests to the demo.

## Check a clean checkout

Use Node.js 24 and the pnpm version in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm exec playwright install chromium
pnpm e2e
```

Skip the browser installation when the matching Chromium build is available. `pnpm check` builds the production app. Playwright starts that build on loopback port 3187 and tests both generated HTML files. Stop any other server on that port before running the suite.

The [CI workflow](.github/workflows/ci.yml) runs **Check** and **Browser workflows** independently on pull requests to `main`, pushes to `main` and manual runs. Each job builds from a fresh checkout. A passing local test run and a passing GitHub Actions run are separate pieces of evidence.

## Repository administration

[Protect main](.github/rulesets/protect-main.json) is a reference configuration for the default branch. It blocks deletion and force pushes, requires a pull request and requires review discussions to be resolved. The approval count is zero so a solo maintainer can merge. GitHub enforces the [live ruleset](https://github.com/HAIXIN-ZHANG/property-tracker/rules/29483624) separately from the checked-in file. Updating the JSON alone does not change enforcement. GitHub automatically removes merged source branches. Auto-merge is off.

The ruleset leaves status checks optional. Before requiring **Check** or **Browser workflows**, confirm both job names on a successful pull request run.

## Reproduce the portfolio media

Run `pnpm showcase` with Playwright Chromium available. It builds the app, starts a temporary loopback server, and captures the fictional demo with the clock fixed to a Monday in Perth. The two device compositions use the same light UI. Set `NEXT_PUBLIC_SITE_URL` before building for a public origin. Local builds use a relative image URL.

Use `pnpm showcase --keep-og` when the share image content is unchanged. After building, run `node scripts/showcase.mjs --stills-only` or `node scripts/showcase.mjs --video-only` to regenerate a subset. The WebM uses Playwright's built-in recorder. Check the framing, duration and source quotes before committing new media.
