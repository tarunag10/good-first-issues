# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| `main` (0.1.x) | Yes |

The project is a static, browser-only page with no backend, no accounts, and no analytics.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub Security Advisories:

<https://github.com/tarunag10/good-first-issues/security/advisories/new>

Include:

- a short description of the issue and its impact;
- steps to reproduce (the pasted file list, filter query, or URL state if relevant);
- browser and viewport size;
- any suggested fix.

Please avoid opening a public issue for untrusted input that could execute script. We aim to acknowledge reports within 7 days.

## Scope

In scope:

- DOM XSS or HTML injection through pasted file lists, saved examples (`localStorage`), URL filter parameters, or generated Markdown;
- filter/search handling that drops, leaks, or mislabels tasks;
- clipboard, download (blob URL handling), or storage failure that breaks the page;
- accessibility regressions in keyboard use, labels, focus, or live regions;
- security headers in `vercel.json` (CSP, framing, permissions).

Out of scope:

- vulnerabilities in GitHub, Vercel, or browser infrastructure;
- content accuracy of external links (please open a normal issue);
- dependency advisories that only affect local development unless they change the built page.

## Safe harbour

We will not pursue legal action for good-faith research that respects this policy and avoids privacy violations, service disruption, and data destruction.
