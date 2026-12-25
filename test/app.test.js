import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://good-first-issues.vercel.app/' });
const copied = [];

// Start with corrupt saved-example data to exercise loadSavedExamples resilience.
dom.window.localStorage.setItem('open-access-uk:saved-file-list-examples', '{broken');

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true
});
Object.defineProperty(dom.window.navigator, 'clipboard', {
  value: { writeText: async (value) => copied.push(value) },
  configurable: true
});

await import('../src/app.js');

test('corrupt saved examples are tolerated and rendered as empty state', () => {
  assert.match(
    document.querySelector('#saved-examples').textContent,
    /Saved examples\s+No saved file lists yet\./
  );
});

test('sample signals render readiness, roadmap and good-first issues', () => {
  document.querySelector('#sample').click();
  const output = document.querySelector('#output').textContent;
  assert.match(output, /Readiness score: \d+%/);
  assert.match(output, /Grouped roadmap checklist/);
  assert.match(output, /Good-first-issue suggestions/);
  assert.match(output, /Policy and documentation TODOs/);

  assert.ok(document.querySelectorAll('.recommendation-group').length >= 1);
  assert.ok(document.querySelectorAll('.copy-suggestion').length >= 1);
  assert.ok(document.querySelectorAll('.preset').length >= 1);
});

test('saving an example persists it and round-trips through the saved list', async () => {
  document.querySelector('#sample').click();
  document.querySelector('#save-example').click();

  const stored = JSON.parse(localStorage.getItem('open-access-uk:saved-file-list-examples'));
  assert.equal(stored.length, 1);
  assert.ok(stored[0].files.includes('README.md'));
  assert.ok(stored[0].id.startsWith('saved-'));

  const button = document.querySelector('.saved-example');
  assert.ok(button);
  assert.match(button.textContent, /Saved example/);

  const input = document.querySelector('#files');
  input.value = '';
  button.click();
  assert.ok(input.value.includes('README.md'));
});

test('saved examples can be cleared', () => {
  document.querySelector('#save-example').click();
  document.querySelector('#clear-examples').click();
  assert.equal(localStorage.getItem('open-access-uk:saved-file-list-examples'), null);
  assert.match(document.querySelector('#saved-examples').textContent, /No saved file lists yet/);
});

test('copy issue text writes markdown to the clipboard', async () => {
  document.querySelector('#sample').click();
  copied.length = 0;
  document.querySelector('.copy-suggestion').click();
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.equal(copied.length, 1);
  assert.match(copied[0], /^## Summary/);
  assert.match(copied[0], /## Suggested labels/);
});
