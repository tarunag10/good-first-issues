# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Accessible filter and search controls for roadmap tasks and issue suggestions, with filter state stored in the URL.
- Copy-issue-link buttons for each roadmap recommendation and issue suggestion.
- Downloadable launch pack Markdown with blob URL cleanup and copy fallback.
- Deterministic eval suites under `evals/cases/` with a network-free runner (`npm run evals`).
- `SECURITY.md`, `CODE_OF_CONDUCT.md`, pull request template, issue forms, Dependabot config, `robots.txt`, `sitemap.xml`, favicon, and JSON-LD structured data.
- Security headers in `vercel.json` (CSP, framing, permissions policy).

### Changed

- README and CONTRIBUTING now document lint, test, eval, and build commands.
- CI installs with `npm ci` and runs lint, tests, evals, and the static check.

### Fixed

- Escaped all values interpolated into `innerHTML` (including saved example names and ids from `localStorage`).
- Whole-word signal matching so `demo` no longer matches `demolition.md`; issue templates now match `.github/ISSUE_TEMPLATE/` directories and `.yml` forms.
- Input normalisation handles strings, duplicates, whitespace, and Windows path separators; onboarding limits are clamped.
- Local storage reads, writes, and clears are guarded against blocked or full storage.
- Clipboard copy falls back to `execCommand` and then to a selected manual-copy box with status feedback.
- Accessibility: skip link, focus target, reduced-motion support, visible mobile nav, labelled filter controls, status live regions, and no `aria-label` on role-less divs.

## [0.1.0]

### Added

- Initial static maintainer readiness helper with readiness scoring, grouped roadmap, policy TODOs, issue suggestions, onboarding pack, launch pack, presets, and saved examples.
