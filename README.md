# Open Source Maintainer Helper

[![CI](https://github.com/tarunag10/good-first-issues/actions/workflows/ci.yml/badge.svg)](https://github.com/tarunag10/good-first-issues/actions/workflows/ci.yml)

Checks project readiness and generates contributor-friendly issue ideas for civic and open-source maintainers. Static, no-backend, and private by default.

## Demo

Open `index.html` in a browser, or use the hosted build at <https://good-first-issues.vercel.app/>. This repository is intentionally no-backend and keeps user data local to the browser.

Paste repository file names, labels, or visible README signals into the textarea. The helper checks for:

- README
- CONTRIBUTING
- LICENSE
- SECURITY
- CODE_OF_CONDUCT
- accessibility statement
- issue templates
- good-first-issue labels
- roadmap
- screenshots or demo link
- beginner-friendly docs

The browser-only demo returns a readiness score, concrete policy/documentation TODOs, and starter issue suggestions with labels and acceptance-oriented descriptions.

## First-slice capability

The maintainer helper generates a grouped roadmap checklist while keeping the existing readiness score. Recommendations are grouped by:

- documentation
- accessibility
- security
- community
- demo quality

The grouped helper is exported as `buildMaintainerRoadmap(files)` from `src/helper.js` and returns status, labels, rationale, and acceptance criteria for each maintainer signal.

## Slice 2 issue and preset workflow

The browser UI supports maintainer export tasks:

- copy GitHub issue markdown for each roadmap recommendation
- copy grouped GitHub issue markdown for a whole roadmap category
- load starter file-list presets for common repo states
- save the current repository file list locally and reload it later
- generate a contributor onboarding pack with a suggested first issue, issue sequence, labels, acceptance criteria, and copyable Markdown

Reusable helpers are exported from `src/helper.js`:

- `buildIssueMarkdown(item)`
- `buildCategoryIssueMarkdown(group)`
- `buildContributorOnboardingPack(files, options)`
- `fileListPresets`

## Filter, share, and download workflow

- **Filter and search** roadmap tasks and issue suggestions by free text, category, and status. Filter state is kept in the URL (`?q=`, `category=`, `status=`) so views can be bookmarked or shared; unknown values fall back safely.
- **Copy issue links** for a recommendation or suggestion; the link carries the active filters and a safe `#rec-…` or `#suggestion-…` anchor.
- **Copy text** uses `navigator.clipboard`, falls back to `execCommand('copy')`, and then reveals a selected manual-copy box with a status message.
- **Download** the launch pack as Markdown. Blob URLs are revoked after the click, and browsers without blob support fall back to copy.
- **Saved examples** survive blocked or full `localStorage`, and stored values are escaped before rendering.

## Maintainer use cases

- audit a civic tech repository before inviting new contributors
- create a small backlog of `good first issue` tasks
- spot missing governance and safety files
- make static demos easier for beginners to understand

## Development and verification

Requires Node.js 22 or newer.

```bash
npm install
npm run check   # lint, unit tests, evals, static check
```

- `npm run lint` — `node --check` on browser, helper, build, and eval scripts
- `npm test` — `node --test` suites in `test/` (jsdom for page behaviour)
- `npm run evals` — deterministic content-invariance evals in `evals/cases/` via `evals/run.mjs`
- `npm run build` — static HTML/accessibility smoke check

CI runs all four on pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution steps.

## Repository layout

- `index.html`, `styles.css`, `src/app.js` — static page and browser wiring
- `src/helper.js` — pure readiness, roadmap, markdown, filter, and sharing helpers
- `test/` — node:test suites; `evals/` — deterministic eval cases and runner
- `scripts/check-static.mjs` — static HTML/accessibility gate
- `.github/` — CI, issue forms, pull request template, Dependabot

## Accessibility

Target: WCAG 2.2 AA. Skip link, visible focus, labelled filters, status live regions, reduced-motion support, and a visible mobile nav are documented in [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Open-source basics

- Code: MIT licence (see [LICENSE](LICENSE))
- Content/templates: use with attribution under CC BY 4.0 where marked
- Accessibility target: WCAG 2.2 AA
- Contributions: start with issues labelled `good first issue`; see [CONTRIBUTING.md](CONTRIBUTING.md)
- Community: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Security: [SECURITY.md](SECURITY.md)
- Changes: [CHANGELOG.md](CHANGELOG.md)

## Safety note

This project provides information and drafting support, not legal advice. Users should check deadlines, local rules, and professional advice where needed.
