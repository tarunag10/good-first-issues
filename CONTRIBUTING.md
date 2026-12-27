# Contributing

Thanks for helping make public-service tools easier to use.

## Local setup

Requires Node.js 22 or newer.

```bash
npm install
npm run check   # lint, unit tests, evals, static accessibility check
```

Individual commands:

- `npm run lint` — syntax-checks the browser, helper, build, and eval scripts.
- `npm test` — `node --test` suites, using jsdom for browser behaviour.
- `npm run evals` — deterministic eval cases in `evals/cases/` (no network, no LLM).
- `npm run build` — static HTML/accessibility smoke check (`scripts/check-static.mjs`).

## Good contributions

- Improve plain-English copy.
- Add tested templates or directory entries with official sources.
- Fix accessibility issues with keyboard, screen reader, colour contrast, or layout.
- Keep tools no-backend unless a separate privacy review is opened.
- Add a focused test or eval case for every behaviour change.

## Pull request checklist

- [ ] Run `npm run check`.
- [ ] Check keyboard-only navigation for UI changes.
- [ ] Escape user-controlled text before inserting it as HTML.
- [ ] Validate URL parameters and `localStorage` reads; never throw on bad input.
- [ ] Avoid collecting personal data.

## Commit style

Use short, focused commits. Conventional prefixes (`fix:`, `feat:`, `test:`, `docs:`, `chore:`) are welcome.
