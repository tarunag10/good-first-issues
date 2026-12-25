import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildMaintainerRoadmap } from '../src/helper.js';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const checkScript = path.join(repoRoot, 'scripts', 'check-static.mjs');
const html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8');

test('index.html script tags reference files that exist on disk', () => {
  const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0);
  for (const src of scripts) {
    assert.ok(fs.existsSync(path.join(repoRoot, src)), `missing script ${src}`);
  }
});

test('check-static passes for the committed page', () => {
  const result = spawnSync(process.execPath, [checkScript], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /passed/);
});

test('check-static fails when accessibility markers are missing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'good-first-issues-check-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html><body></body></html>');
  const result = spawnSync(process.execPath, [checkScript], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing <main landmark/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('roadmap categories are deduped and recommendation ids are unique', () => {
  const roadmap = buildMaintainerRoadmap(['README.md']);
  const categories = roadmap.map((group) => group.category);
  assert.equal(new Set(categories).size, categories.length);

  const ids = roadmap.flatMap((group) => group.items.map((item) => item.id));
  assert.equal(new Set(ids).size, ids.length);
});
