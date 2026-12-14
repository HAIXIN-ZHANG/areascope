# AreaScope

**An offline notebook for Perth home buyers.** Take the original quotes, inspection notes and unanswered questions with you to the next home open.

An agent corrects a price from **$785,000 to $775,000**. A simple price history can make that look like a $10,000 discount. AreaScope keeps the original message and shows which figure the agent corrected.

## Try it without installing

[Download AreaScope-Demo.html](https://github.com/HAIXIN-ZHANG/property-tracker/releases/latest/download/AreaScope-Demo.html) and open the file in a desktop browser. Explore three fictional homes offline. No account is required.

[Start your own shortlist](https://github.com/HAIXIN-ZHANG/property-tracker/releases/latest/download/AreaScope.html) · [Release notes](https://github.com/HAIXIN-ZHANG/property-tracker/releases/latest) · [Watch the one-minute demo](docs/media/demo.webm)

The personal file stores data in your browser. Export a backup before moving it or clearing browser data.

[Run locally](#run-locally) · [How it works](docs/WORKSPACE.md) · [Browser tests](tests/e2e/shortlist.spec.ts) · [CI runs](https://github.com/HAIXIN-ZHANG/property-tracker/actions/workflows/ci.yml)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/showcase-dark.png" />
  <img src="docs/media/showcase.png" alt="AreaScope shows the same unresolved parking question in the desktop shortlist and the mobile inspection plan." />
</picture>

[Desktop detail](docs/screenshots/shortlist.png) · [Chinese interface](docs/screenshots/shortlist-zh.png) · [中文界面](docs/screenshots/shortlist-zh.png)

## Try the Wattle Lane inspection

The same email says the driveway is shared and there is no exclusive bay. The brochure promises one. Open **14 Wattle Lane** in the demo to see how the two claims affect the next visit.

1. **Check the source.** Select the crossed-out $785,000 on the Wattle Lane timeline. The original wording is still available. The correction names its original figure. If you void that source, the app compares the new figure with the previous valid guide.
2. **Keep the disagreement open.** Choose **Ask** beside the car bay question. Copy the draft and mark it as asked. The conflict remains visible while you wait. The app sends nothing.
3. **Take a note at the door.** In the [phone layout](docs/screenshots/today.png), open the 10:00 visit. Choose **Add inspection note** and link an observation to the question. Recording an observation leaves the question open.
4. **Compare on desktop.** Set a three-bedroom minimum and a $750,000 budget. The guide for Paperbark Road stays unknown. **Reset** restores the fictional examples.

[![Watch the demo. Review a new guide, inspect the original quote and compare homes against a budget.](docs/media/demo-poster.png)](docs/media/demo.webm)

## Run locally

Use Node.js 24 and pnpm 9.15.0. No account, API key or listing feed is required.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Optional sharing metadata uses [one public setting](.env.example). Leave it empty for local use.

Open `http://localhost:3000/demo` for the demo or `http://localhost:3000/` for your own shortlist. Both support English and Chinese.

For an offline copy, run `pnpm portable` and open the generated HTML directly in a browser.

| File                       | Use                                                        |
| -------------------------- | ---------------------------------------------------------- |
| `dist/AreaScope-Demo.html` | Share the fictional demo. It has no link to personal mode. |
| `dist/AreaScope.html`      | Keep a personal shortlist in this browser profile.         |

**Back up before moving.** The web app and offline file have independent storage. Use **Data & backup** to export JSON. Check the downloaded file before choosing **Saved**, then preview it in the destination workspace. Backups are unencrypted. Clearing browser data can erase your records.

## Engineering highlights

- **Evidence before price changes.** The [amount parser](src/lib/research/claims.mjs) ignores land measurements. When a quote contains a range, the [review form](src/components/research/forms.tsx) asks which amount to track. Repeating the amount and price type adds evidence without changing the guide.
- **Safe local writes.** The [storage hook](src/components/research/use-book.ts) serialises edits and uses Web Locks when available. The [domain model](src/lib/research/book.ts) checks the last loaded snapshot before writing, validates references and migrates older backups. [Unit tests](src/lib/research/book.test.ts) cover these rules.
- **One UI for web and offline use.** The [portable build](scripts/portable.mjs) packages the React workspace and Panda CSS into a single file. [Playwright](tests/e2e/shortlist.spec.ts) verifies the disconnected demo makes no HTTP requests and checks restore, stale tabs and mobile layouts.

## Product decisions and limits

[Why these choices matter](docs/DECISIONS.md)

Buyers bring their own listings. AreaScope keeps quotes and questions together. It does not scrape listings, estimate value, verify title rights or sync across devices. Without Web Locks, simultaneous writes can still race.

The project began as a suburb explorer. In a [pilot with fictional records](docs/archive/discovery/PILOT_VALIDATION.md), a spreadsheet and chat could also recover the original quote. That left a more specific question. When a buyer walks into the next inspection, can they spot what still needs checking?

The notebook puts unresolved conflicts first and keeps them visible after the buyer asks for clarification. The [proposed two-listing trial](docs/archive/TODO.md#two-listing-trial) would measure whether that helps enough to justify the time spent entering evidence. No time saving has been established.

The earlier suburb explorer at `http://localhost:3000/areas` remains a read-only sample in the web build.

## Verify a change

```sh
pnpm check
pnpm e2e
```

The first command checks formatting, lint, types and Jest tests, then builds the app. The second uses Chromium to test the production server and offline files. See [browser setup and PR guidance](CONTRIBUTING.md), [verification coverage](docs/VERIFICATION.md) and the [design verification report](docs/reviews/DESIGN_CHANGES_REPORT.md).
