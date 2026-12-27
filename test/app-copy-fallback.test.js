import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://good-first-issues.vercel.app/' });
let legacyResult = true;
let legacyCalls = 0;
let copiedText = '';

dom.window.document.execCommand = (command) => {
  if (command !== 'copy') return false;
  legacyCalls += 1;
  const buffer = dom.window.document.querySelector('.copy-buffer');
  copiedText = buffer ? buffer.value : '';
  return legacyResult;
};

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});
Object.defineProperty(dom.window.navigator, 'clipboard', {
  value: undefined,
  configurable: true,
});

await import('../src/app.js');

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test('legacy execCommand fallback copies text and cleans up its buffer', async () => {
  document.querySelector('#sample').click();
  legacyResult = true;
  legacyCalls = 0;
  copiedText = '';

  document.querySelector('.copy-suggestion').click();
  await tick();

  assert.equal(legacyCalls, 1);
  assert.match(copiedText, /^## Summary/);
  assert.equal(document.querySelector('.copy-buffer'), null);
  assert.equal(document.querySelector('#copy-fallback').hidden, true);
  assert.match(document.querySelector('#status').textContent, /Issue markdown copied\./);
});

test('clipboard rejection falls back to execCommand', async () => {
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    value: { writeText: async () => { throw new Error('NotAllowedError'); } },
    configurable: true,
  });
  legacyResult = true;
  legacyCalls = 0;
  copiedText = '';

  document.querySelector('#copy-launch-pack').click();
  await tick();

  assert.equal(legacyCalls, 1);
  assert.match(copiedText, /# Open Access UK repo maintainer launch pack/);
  assert.match(document.querySelector('#status').textContent, /Launch pack copied\./);
});

test('failed copy reveals a selected manual fallback box', async () => {
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    value: { writeText: async () => { throw new Error('NotAllowedError'); } },
    configurable: true,
  });
  legacyResult = false;

  document.querySelector('.copy-suggestion').click();
  await tick();

  const fallback = document.querySelector('#copy-fallback');
  assert.equal(fallback.hidden, false);
  assert.match(document.querySelector('#copy-fallback-text').value, /^## Summary/);
  assert.match(document.querySelector('#status').textContent, /Copy failed/);
  assert.equal(document.querySelector('#status').classList.contains('is-error'), true);
});
