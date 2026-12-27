import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://good-first-issues.vercel.app/' });
const storageKey = 'open-access-uk:saved-file-list-examples';

dom.window.localStorage.setItem(storageKey, JSON.stringify([
  { id: 'one', name: 'Saved one', files: ['README.md'] },
]));
let setItemError = null;
let removeItemError = null;
const originalSetItem = dom.window.Storage.prototype.setItem;
const originalRemoveItem = dom.window.Storage.prototype.removeItem;
dom.window.Storage.prototype.setItem = function setItem(key, value) {
  if (setItemError) throw setItemError;
  return originalSetItem.call(this, key, value);
};
dom.window.Storage.prototype.removeItem = function removeItem(key) {
  if (removeItemError) throw removeItemError;
  return originalRemoveItem.call(this, key);
};
setItemError = new Error('QuotaExceededError');
removeItemError = new Error('SecurityError');

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});

await import('../src/app.js');

test('stored examples still load when storage writes are blocked', () => {
  assert.match(document.querySelector('#saved-examples').textContent, /Saved one/);
});

test('saving reports a blocked storage instead of throwing', () => {
  document.querySelector('#save-example').click();
  const status = document.querySelector('#status').textContent;
  assert.match(status, /Could not save: browser storage is unavailable\./);
  assert.equal(document.querySelector('#status').classList.contains('is-error'), true);
  assert.ok(dom.window.localStorage.getItem(storageKey).includes('Saved one'));
});

test('clearing reports a blocked storage instead of throwing', () => {
  document.querySelector('#clear-examples').click();
  assert.match(document.querySelector('#status').textContent, /Could not clear saved examples\./);
  assert.ok(dom.window.localStorage.getItem(storageKey).includes('Saved one'));
});
