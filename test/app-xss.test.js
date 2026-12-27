import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://good-first-issues.vercel.app/' });
const storageKey = 'open-access-uk:saved-file-list-examples';
const payload = '<img src=x onerror="window.__xss=1">';

// A saved example is attacker-controlled storage data and used to be
// interpolated straight into innerHTML.
dom.window.localStorage.setItem(storageKey, JSON.stringify([
  { id: `x" data-evil="1`, name: payload, files: ['README.md'] },
]));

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

test('saved example names and ids are escaped before reaching innerHTML', () => {
  document.querySelector('#sample').click();
  document.querySelector('#save-example').click();

  const saved = document.querySelector('#saved-examples');
  assert.equal(saved.querySelector('img'), null);
  assert.ok(saved.textContent.includes(payload));
  assert.equal(dom.window.__xss, undefined);

  const stored = [...saved.querySelectorAll('.saved-example')]
    .find((button) => button.textContent.includes(payload));
  assert.ok(stored);
  assert.equal(stored.dataset.example, `x" data-evil="1`);
  assert.equal(stored.getAttribute('data-evil'), null);
});

test('render output escapes check copy and keeps markup intact', () => {
  const output = document.querySelector('#output');
  assert.ok(output.querySelector('h2'));
  assert.equal(output.querySelector('script'), null);
  assert.equal(output.querySelector('#onboarding-pack').tagName, 'TEXTAREA');
  assert.match(output.querySelector('#onboarding-pack').value, /# Open Access UK repo/);
});
