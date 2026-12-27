import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://good-first-issues.vercel.app/' });
const clicked = [];
const revoked = [];
let blobType = '';
let blobSize = 0;

dom.window.HTMLAnchorElement.prototype.click = function click() {
  clicked.push({ href: this.getAttribute('href'), download: this.download });
};
globalThis.URL.createObjectURL = (blob) => {
  blobType = blob.type;
  blobSize = blob.size;
  return 'blob:mock-url';
};
globalThis.URL.revokeObjectURL = (url) => revoked.push(url);

const copied = [];
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});
Object.defineProperty(dom.window.navigator, 'clipboard', {
  value: { writeText: async (value) => copied.push(value) },
  configurable: true,
});

await import('../src/app.js');

const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

test('downloading the launch pack creates and revokes a blob URL', async () => {
  document.querySelector('#sample').click();
  clicked.length = 0;
  revoked.length = 0;

  document.querySelector('#download-launch-pack').click();
  await tick();

  assert.equal(clicked.length, 1);
  assert.equal(clicked[0].href, 'blob:mock-url');
  assert.equal(clicked[0].download, 'open-access-uk-repo-launch-pack.md');
  assert.match(blobType, /text\/markdown/);
  assert.ok(blobSize > 100);
  assert.deepEqual(revoked, ['blob:mock-url']);
  assert.equal(document.querySelectorAll('a[download]').length, 0);
  assert.match(document.querySelector('#status').textContent, /Downloaded open-access-uk-repo-launch-pack\.md\./);
});

test('download falls back to copying when blob URLs are unavailable', async () => {
  const original = globalThis.URL.createObjectURL;
  globalThis.URL.createObjectURL = undefined;
  copied.length = 0;

  document.querySelector('#download-launch-pack').click();
  await tick();

  globalThis.URL.createObjectURL = original;

  assert.equal(copied.length, 1);
  assert.match(copied[0], /# Open Access UK repo maintainer launch pack/);
  assert.match(document.querySelector('#status').textContent, /Launch pack copied as open-access-uk-repo-launch-pack\.md\./);
});
