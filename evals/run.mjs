#!/usr/bin/env node
// Deterministic evals for the maintainer helper: no network, no LLM calls.
// Cases live in evals/cases/*.json and assert the core content contracts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeRepoReadiness,
  buildContributorOnboardingPack,
  buildDownloadFilename,
  buildFilterQuery,
  buildIssueMarkdown,
  buildMaintainerLaunchPack,
  buildMaintainerRoadmap,
  buildShareUrl,
  checks,
  escapeHtml,
  filterIssues,
  filterRoadmap,
  parseFilters,
  suggestGoodFirstIssues,
} from '../src/helper.js';

const casesDir = fileURLToPath(new URL('./cases/', import.meta.url));

function snapshot(files) {
  const analysis = analyzeRepoReadiness(files);
  return {
    score: analysis.score,
    present: analysis.present.map((check) => check.id),
    missing: analysis.missing.map((check) => check.id),
  };
}

const checkHandlers = {
  'readiness-equal': (c) => {
    assert.deepEqual(snapshot(c.filesB), snapshot(c.filesA));
  },
  'readiness-score': (c) => {
    assert.equal(analyzeRepoReadiness(c.files).score, c.score);
  },
  signal: (c) => {
    const present = analyzeRepoReadiness(c.files).present.some((check) => check.id === c.checkId);
    assert.equal(present, c.present);
  },
  'escape-html': (c) => {
    assert.equal(escapeHtml(c.input), c.expect);
  },
  'filter-roundtrip': (c) => {
    const parsed = parseFilters(c.search);
    assert.deepEqual(parsed, c.expect);
    assert.equal(buildFilterQuery(parsed), c.query);
  },
  'roadmap-filter': (c) => {
    const roadmap = buildMaintainerRoadmap(c.files);
    const ids = filterRoadmap(roadmap, c.filters).flatMap((group) => group.items.map((item) => item.id));
    assert.deepEqual(ids, c.expectedIds);
  },
  'issue-filter': (c) => {
    const issues = suggestGoodFirstIssues(c.files);
    const ids = filterIssues(issues, c.filters).map((issue) => issue.id);
    assert.deepEqual(ids, c.expectedIds);
  },
  'share-url': (c) => {
    assert.equal(buildShareUrl(c.location, c.filters, c.targetId), c.expect);
  },
  'download-name': (c) => {
    assert.equal(buildDownloadFilename(c.projectName, c.suffix), c.expect);
  },
  'markdown-contract': (c) => {
    const launch = buildMaintainerLaunchPack(c.files, { projectName: c.projectName });
    for (const section of c.sections) {
      assert.ok(launch.markdown.includes(section), `launch markdown missing: ${section}`);
    }
  },
  'markdown-invariant': (c) => {
    const options = { projectName: c.projectName };
    assert.equal(
      buildMaintainerLaunchPack(c.filesB, options).markdown,
      buildMaintainerLaunchPack(c.filesA, options).markdown,
    );
    assert.deepEqual(
      buildContributorOnboardingPack(c.filesB, options).starterSequence,
      buildContributorOnboardingPack(c.filesA, options).starterSequence,
    );
  },
  'pack-limit': (c) => {
    const pack = buildContributorOnboardingPack(c.files, {
      projectName: c.projectName,
      limit: c.limit,
    });
    assert.ok(pack.starterSequence.length >= c.min, `sequence too short: ${pack.starterSequence.length}`);
    assert.ok(pack.starterSequence.length <= c.max, `sequence too long: ${pack.starterSequence.length}`);
  },
  'pack-title': (c) => {
    const pack = buildContributorOnboardingPack(c.files, { projectName: c.projectName });
    assert.equal(pack.projectName, c.expect);
  },
  'unique-ids': (c) => {
    const roadmapIds = buildMaintainerRoadmap(c.files)
      .flatMap((group) => group.items.map((item) => item.id));
    assert.equal(new Set(roadmapIds).size, roadmapIds.length);

    const issueIds = suggestGoodFirstIssues(c.files).map((issue) => issue.id);
    assert.equal(new Set(issueIds).size, issueIds.length);

    const checkIds = checks.map((check) => check.id);
    assert.equal(new Set(checkIds).size, checkIds.length);
  },
  'markdown-empty': (c) => {
    assert.equal(buildIssueMarkdown(c.input), c.expect);
  },
};

function loadSuites() {
  return fs.readdirSync(casesDir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => {
      const suite = JSON.parse(fs.readFileSync(path.join(casesDir, name), 'utf8'));
      return { name, suite };
    });
}

let passed = 0;
const failures = [];
let total = 0;

for (const { name, suite } of loadSuites()) {
  for (const testCase of suite.cases) {
    total += 1;
    const handler = checkHandlers[testCase.check];
    try {
      if (!handler) throw new Error(`unknown eval check: ${testCase.check}`);
      handler(testCase);
      passed += 1;
    } catch (error) {
      failures.push({ file: name, id: testCase.id, message: error.message });
    }
  }
}

for (const failure of failures) {
  console.error(`FAIL ${failure.id} (${failure.file}): ${failure.message}`);
}
console.log(`eval cases: ${total}, passed: ${passed}, failed: ${failures.length}`);
if (failures.length) {
  console.log('eval cases failed');
  process.exitCode = 1;
} else {
  console.log('all eval cases passed');
}
