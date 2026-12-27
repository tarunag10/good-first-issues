import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, {
  url: 'https://good-first-issues.vercel.app/?q=security&category=Security&status=todo',
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});
Object.defineProperty(dom.window.navigator, 'clipboard', {
  value: { writeText: async () => {} },
  configurable: true,
});

await import('../src/app.js');

const query = document.querySelector('#filter-query');
const category = document.querySelector('#filter-category');
const status = document.querySelector('#filter-status');

test('filter controls are populated and restored from the URL', () => {
  assert.deepEqual(
    [...category.options].map((option) => option.value),
    ['all', 'Documentation', 'Accessibility', 'Security', 'Community', 'Demo quality'],
  );
  assert.equal(query.value, 'security');
  assert.equal(category.value, 'Security');
  assert.equal(status.value, 'todo');
});

test('initial filter state filters roadmap and issue suggestions', () => {
  const groups = document.querySelectorAll('.recommendation-group');
  assert.equal(groups.length, 1);
  assert.match(groups[0].querySelector('h4').textContent, /Security/);

  const cards = document.querySelectorAll('#output .cards .card');
  assert.equal(cards.length, 1);
  assert.match(cards[0].textContent, /Security/i);

  assert.match(
    document.querySelector('#filter-summary').textContent,
    /Showing 1 of \d+ roadmap tasks and 1 of \d+ issue suggestions\./,
  );
});

test('typing in the search field keeps filter state in the URL', () => {
  query.value = 'accessibility';
  query.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

  assert.equal(window.location.search, '?q=accessibility&category=Security&status=todo');
  // No Security item mentions accessibility, so both lists show an empty state.
  assert.match(document.querySelector('#output').textContent, /No roadmap tasks match these filters\./);
  assert.match(document.querySelector('#output').textContent, /No issue suggestions match these filters\./);
});

test('changing category and clearing filters updates state and URL', () => {
  category.value = 'all';
  category.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.equal(window.location.search, '?q=accessibility&status=todo');
  assert.ok(document.querySelectorAll('.recommendation-group').length >= 1);

  document.querySelector('#clear-filters').click();
  assert.equal(window.location.search, '');
  assert.equal(query.value, '');
  assert.equal(category.value, 'all');
  assert.equal(status.value, 'all');
  assert.ok(document.querySelectorAll('#output .cards .card').length > 1);
});

test('share links carry the current filters and a safe anchor', async () => {
  const copied = [];
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    value: { writeText: async (value) => copied.push(value) },
    configurable: true,
  });

  query.value = 'accessibility';
  query.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

  document.querySelector('.copy-recommendation-link').click();
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.equal(copied.length, 1);
  assert.equal(
    copied[0],
    'https://good-first-issues.vercel.app/?q=accessibility#rec-accessibility',
  );
  assert.match(document.querySelector('#status').textContent, /Issue link copied\./);
});
