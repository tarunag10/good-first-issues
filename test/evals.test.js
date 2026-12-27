import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const runner = path.join(repoRoot, 'evals', 'run.mjs');
const casesDir = path.join(repoRoot, 'evals', 'cases');

test('eval cases load and use unique ids', () => {
  const files = fs.readdirSync(casesDir).filter((name) => name.endsWith('.json'));
  assert.ok(files.length >= 3);
  const ids = [];
  for (const file of files) {
    const suite = JSON.parse(fs.readFileSync(path.join(casesDir, file), 'utf8'));
    assert.equal(typeof suite.suite, 'string');
    assert.ok(Array.isArray(suite.cases) && suite.cases.length > 0);
    for (const evalCase of suite.cases) {
      assert.ok(evalCase.id);
      assert.ok(evalCase.check);
      ids.push(evalCase.id);
    }
  }
  assert.equal(new Set(ids).size, ids.length);
});

test('eval runner passes deterministically without a network', () => {
  const result = spawnSync(process.execPath, [runner], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /eval cases: \d+, passed: \d+, failed: 0/);
  assert.match(result.stdout, /all eval cases passed/);
});
