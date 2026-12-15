# Contributing to AreaScope

Start with the [buyer workflow](docs/WORKSPACE.md) and [design changes](docs/reviews/DESIGN_CHANGES_REPORT.md).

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

The [CI workflow](.github/workflows/ci.yml) runs on pull requests to `main`, pushes to `main` and manual runs. **Check** runs the source checks from `pnpm check`. **Browser workflows** builds the production app once, runs Playwright and checks the [portable file budgets](docs/VERIFICATION.md#offline-files) with `pnpm verify:portable`. Both jobs use the locked dependencies.

When a browser test fails, open the run's `playwright-failure` artifact within seven days. Inspect the HTML report, screenshot and trace. Open a downloaded trace locally with `pnpm exec playwright show-trace path/to/trace.zip`. Use only fictional records in tests.

## Deploy the live demo

On a push to `main`, [CI](.github/workflows/ci.yml) waits for both checks before deploying to [GitHub Pages](https://haixin-zhang.github.io/property-tracker/). The deployment job checks the branch tip and the two file hashes, then stages only `AreaScope-Demo.html` as `index.html`. Keep Pages set to **GitHub Actions**. Pull requests and manual CI runs cannot deploy.

To recover from a transient Pages failure, re-run the failed job for the current tip while its tested files are available. For an older commit, use a new reviewed change to `main`. Verify the live response against the demo hash in the CI summary. The site tracks main independently of versioned downloads.

## Publish a release

1. Wait for both jobs of **CI** on the intended `main` commit. The browser job uploads the tested HTML files and `SHA256SUMS` as `areascope-<commit>` for 14 days. If the artifact expired, run **CI** again on `main`.
2. Open **Actions → Release → Run workflow**. Select `main`, enter a new stable version such as `v1.0.1` and leave **Publish** unchecked. This read-only run verifies the version, the latest eligible CI run for the exact commit, and both hashes. It creates no tag or release.
3. Inspect the run summary. Try the downloaded demo offline and check that it contains only fictional homes. Confirm the commit and hashes. If `main` changes, repeat the dry run.
4. Run **Release** again for that version and check **Publish**. Only the publication job has write access. It rechecks the files and branch tip, creates a draft, verifies downloads and then publishes the release. The workflow also checks the published downloads. It never builds or executes the downloaded HTML.
5. If a run fails, inspect the log and the Releases page before retrying. If the failed upload left a draft, confirm it belongs to that run and delete it before retrying the same version. A failure after publication can leave a live release. Never overwrite a published tag. Use a newer version for a correction.

To verify locally, download both HTML files and the checksum file from the same automated release. Run `shasum -a 256 -c SHA256SUMS` in that directory. The manually published v1.0.0 predates the checksum file.

## Repository administration

[Protect main](.github/rulesets/protect-main.json) is a reference configuration for the default branch. It blocks deletion and force pushes, requires a pull request and requires review discussions to be resolved. The approval count is zero so a solo maintainer can merge. GitHub enforces the [live ruleset](https://github.com/HAIXIN-ZHANG/property-tracker/rules/29483624) separately from the checked-in file. Updating the JSON alone does not change enforcement. GitHub automatically removes merged source branches. Auto-merge is off.

Both **Check** and **Browser workflows** must pass on the pull request before merging. The required source for both is GitHub Actions. No additional reviewer is required. Keep these job names stable. To rename a job, run the replacement alongside the old job, update the live ruleset and its reference, then remove the old job.

## Reproduce the portfolio media

Run `pnpm showcase` with Playwright Chromium available. It builds the portable files and captures the standalone fictional demo with the clock fixed to a Monday in Perth. The two device compositions use the same light UI. Set `NEXT_PUBLIC_SITE_URL` before building for a public origin. Local builds use a relative image URL.

Use `pnpm showcase --keep-og` when the share image content is unchanged. After running `pnpm portable`, run `node scripts/showcase.mjs --stills-only` or `node scripts/showcase.mjs --video-only` to regenerate a subset. The WebM uses Playwright's built-in recorder. Check the framing, duration and source quotes before committing new media.
