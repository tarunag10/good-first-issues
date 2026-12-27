import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const checkScript = path.join(repoRoot, 'scripts', 'check-static.mjs');
const html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(repoRoot, 'styles.css'), 'utf8');
const vercel = JSON.parse(fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8'));
const dom = new JSDOM(html, { url: 'https://good-first-issues.vercel.app/' });
const document = dom.window.document;

const referencedAssets = [
  'styles.css',
  'favicon.svg',
  'src/app.js',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'CHANGELOG.md',
];

function runCheck(mutateHtml) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfi-check-'));
  for (const asset of referencedAssets) {
    const target = path.join(dir, asset);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(repoRoot, asset), target);
  }
  fs.writeFileSync(path.join(dir, 'index.html'), mutateHtml ? mutateHtml(html) : html);
  const result = spawnSync(process.execPath, [checkScript], { cwd: dir, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return result;
}

test('static check catches duplicate ids', () => {
  const result = runCheck((page) => page.replace('</main>', '<div id="tool"></div></main>'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Duplicate id attributes: tool/);
});

test('static check catches a missing skip link', () => {
  const result = runCheck((page) => page.replace('<a class="skip-link" href="#main">Skip to main content</a>', ''));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing skip link/);
});

test('static check catches unresolved in-page anchors', () => {
  const result = runCheck((page) => page.replace('</main>', '<p><a href="#missing">x</a></p></main>'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Unresolved in-page anchors: missing/);
});

test('static check catches invalid JSON-LD context', () => {
  const result = runCheck((page) => page.replace('"@context": "https://schema.org"', '"@context": "urn:example"'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /JSON-LD @context must be/);
});

test('static check catches a missing local asset', () => {
  const result = runCheck((page) => page.replace('favicon.svg', 'missing.svg'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing local asset: missing\.svg/);
});

test('page has one skip link, a focusable main target and no duplicate ids', () => {
  const skipLinks = document.querySelectorAll('a.skip-link');
  assert.equal(skipLinks.length, 1);
  assert.equal(skipLinks[0].getAttribute('href'), '#main');
  const main = document.querySelector('#main');
  assert.ok(main);
  assert.equal(main.tagName, 'MAIN');
  assert.equal(main.getAttribute('tabindex'), '-1');

  const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const anchor of document.querySelectorAll('a[href^="#"]')) {
    assert.ok(document.querySelector(anchor.getAttribute('href')), `missing anchor ${anchor.getAttribute('href')}`);
  }
});

test('aria-label is only used on elements with a role or landmark semantics', () => {
  const nativeAllowed = new Set(['NAV', 'SECTION', 'FORM', 'A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'IMG']);
  for (const element of document.querySelectorAll('[aria-label]')) {
    assert.ok(
      nativeAllowed.has(element.tagName) || element.hasAttribute('role'),
      `aria-label on role-less ${element.tagName.toLowerCase()}`,
    );
  }
});

test('JSON-LD is valid WebApplication data for the deployed page', () => {
  const blocks = [...document.querySelectorAll('script[type="application/ld+json"]')];
  assert.equal(blocks.length, 1);
  const data = JSON.parse(blocks[0].textContent);
  assert.equal(data['@context'], 'https://schema.org');
  assert.equal(data['@type'], 'WebApplication');
  assert.equal(data.url, 'https://good-first-issues.vercel.app/');
  assert.equal(data.name, 'Open Source Maintainer Helper');
});

test('vercel headers set CSP and hardening headers', () => {
  const headers = Object.fromEntries(vercel.headers[0].headers.map((header) => [header.key, header.value]));
  assert.match(headers['Content-Security-Policy'], /default-src 'self'/);
  assert.match(headers['Content-Security-Policy'], /script-src 'self'/);
  assert.match(headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.match(headers['Permissions-Policy'], /camera=\(\)/);
});

test('robots.txt points at a sitemap that lists the canonical page', () => {
  const robots = fs.readFileSync(path.join(repoRoot, 'robots.txt'), 'utf8');
  const sitemap = fs.readFileSync(path.join(repoRoot, 'sitemap.xml'), 'utf8');
  assert.match(robots, /Sitemap: https:\/\/good-first-issues\.vercel\.app\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/good-first-issues\.vercel\.app\/<\/loc>/);
  assert.equal((sitemap.match(/<url>/g) || []).length, 1);
});

test('mobile CSS keeps the primary nav visible from 320px to 880px', () => {
  assert.doesNotMatch(css, /\.topbar nav\{display:none\}/);
  assert.match(css, /@media\(max-width:880px\)\{\.topbar\{/);
  assert.match(css, /\.topbar nav\{gap:6px 18px\}/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{html\{scroll-behavior:auto\}\}/);
  assert.match(css, /\.skip-link:focus\{top:12px\}/);
});
