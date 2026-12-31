# AreaScope

An offline notebook for Perth home buyers. It keeps agents' original quotes, inspection notes and unanswered questions together, ready for the next home open.

**[Open the live demo](https://haixin-zhang.github.io/areascope/)** · [Case study](docs/CASE_STUDY.md)

An agent corrects a price from **$785,000 to $775,000**. A simple price history can make that look like a $10,000 discount. AreaScope keeps the original message and shows which figure the agent corrected.

## Try it without installing

The [live demo](https://haixin-zhang.github.io/areascope/) opens with three fictional homes. Open **14 Wattle Lane** and select the crossed-out $785,000 to read the original message. Then look at the car bay question, where the email and the brochure disagree. **Reset** restores the examples.

To use AreaScope offline, download a file and open it in a desktop browser.

| File                                                                                                          | Use                                |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| [AreaScope.html](https://github.com/HAIXIN-ZHANG/areascope/releases/latest/download/AreaScope.html)           | Your own shortlist, starting empty |
| [AreaScope-Demo.html](https://github.com/HAIXIN-ZHANG/areascope/releases/latest/download/AreaScope-Demo.html) | The demo with fictional homes      |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/showcase-dark.png" />
  <img src="docs/media/showcase.png" alt="AreaScope shows the same unresolved parking question in the desktop shortlist and the mobile inspection plan." />
</picture>

## What it does

- **Keeps the evidence.** Quotes and claims stay with the message, brochure or note they came from.
- **Shows disagreements.** When two sources conflict, the question stays open until you record an answer.
- **Plans the visit.** The phone layout shows the week's inspections and the questions still open for each home.
- **Compares homes.** Set a budget and a minimum number of bedrooms. Unknown prices stay unknown.
- **Works offline, in English and Chinese.** There is no account, and records stay in your browser.

AreaScope does not collect listings, estimate a home's value, verify title rights or sync between devices.

[![Watch the demo. Check the original price, ask about parking and compare homes against a budget.](docs/media/demo-poster.png)](docs/media/demo.webm)

## Back up your records

Records are stored in one browser profile, and clearing browser data can erase them. Use **Data & backup** to export a JSON file. Backups are not encrypted. The [workspace guide](docs/WORKSPACE.md) explains backups and each feature.

## Run locally

Use Node.js 24 and pnpm 9.15.0. No API key is needed.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000/demo` for the demo or `http://localhost:3000/` for your own shortlist. `pnpm portable` builds both offline files in `dist/`.

To check a change, run `pnpm check` and then `pnpm e2e`. [CONTRIBUTING.md](CONTRIBUTING.md) covers the browser setup.

## How it is built

AreaScope uses Next.js, React, TypeScript and Panda CSS. One [build script](scripts/portable.mjs) packages the same interface into the two offline files. Writes check for newer data in other tabs and use Web Locks where the browser has them. Without Web Locks, two simultaneous writes can still conflict.

[Architecture](docs/media/architecture.svg) · [Decisions](docs/DECISIONS.md) · [Tests and coverage](docs/VERIFICATION.md) · [Security and privacy](SECURITY.md)
