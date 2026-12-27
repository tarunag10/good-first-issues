import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeRepoReadiness,
  buildCategoryIssueMarkdown,
  buildContributorOnboardingPack,
  buildDownloadFilename,
  buildFilterQuery,
  buildIssueMarkdown,
  buildMaintainerRoadmap,
  buildShareUrl,
  clampLimit,
  escapeHtml,
  fileListPresets,
  filterIssues,
  filterRoadmap,
  getRoadmapCategories,
  normalizeFileList,
  parseFilters,
  suggestGoodFirstIssues,
} from '../src/helper.js';

const fullFiles = [
  'README.md',
  'LICENSE',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  'ACCESSIBILITY.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/labels.yml',
  'ROADMAP.md',
  'index.html',
  'docs/getting-started.md',
];

test('escapeHtml escapes every HTML-significant character', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(\'1\')">'), '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;');
  assert.equal(escapeHtml('A&B'), 'A&amp;B');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(42), '42');
});

test('normalizeFileList handles strings, trims, dedupes and caps input', () => {
  assert.deepEqual(normalizeFileList(' README.md \nreadme.md, LICENSE ,, '), ['README.md', 'LICENSE']);
  assert.deepEqual(normalizeFileList(['src\\app.js', 'SRC/APP.JS', '', 7]), ['src\\app.js', '7']);
  assert.equal(normalizeFileList(null).length, 0);

  const longEntry = 'a'.repeat(250);
  assert.equal(normalizeFileList([longEntry])[0].length, 200);

  const many = Array.from({ length: 600 }, (_, index) => `file-${index}.md`);
  assert.equal(normalizeFileList(many).length, 500);
});

test('readiness is invariant to ordering, duplicates, whitespace and path separators', () => {
  const baseline = analyzeRepoReadiness(fullFiles);
  const shuffled = [...fullFiles].reverse().map((file) => `  ${file.replace(/\//g, '\\')}  `);
  const withDuplicates = [...fullFiles, ...fullFiles.map((file) => file.toUpperCase()), '', '   '];

  for (const variant of [shuffled, withDuplicates]) {
    const analysis = analyzeRepoReadiness(variant);
    assert.equal(analysis.score, baseline.score);
    assert.deepEqual(
      analysis.present.map((check) => check.id),
      baseline.present.map((check) => check.id),
    );
    assert.deepEqual(
      analysis.missing.map((check) => check.id),
      baseline.missing.map((check) => check.id),
    );
  }

  assert.equal(baseline.score, 100);

  // A bare string used to crash `files.map`.
  assert.equal(analyzeRepoReadiness('README.md\nLICENSE').present.length, 2);
});

test('signal matching uses whole words and directory prefixes', () => {
  const demo = (files) => analyzeRepoReadiness(files).present.some((check) => check.id === 'screenshots-demo');

  assert.equal(demo(['README.md', 'demolition.md']), false);
  assert.equal(demo(['README.md', 'demo-notes.md']), true);
  assert.equal(demo(['README.md', 'public/demo/index.html']), true);

  const templates = analyzeRepoReadiness(['.github/ISSUE_TEMPLATE/good-first-issue.md']);
  assert.ok(templates.present.some((check) => check.id === 'issue-templates'));

  const roadmap = analyzeRepoReadiness(['roadmap-notes.md']);
  assert.ok(roadmap.present.some((check) => check.id === 'roadmap'));

  const labels = analyzeRepoReadiness(['good first issue']);
  assert.ok(labels.present.some((check) => check.id === 'good-first-label'));
});

test('clampLimit bounds limits and applies fallbacks', () => {
  assert.equal(clampLimit(undefined, 5, 20), 5);
  assert.equal(clampLimit(null, 5, 20), 5);
  assert.equal(clampLimit('', 5, 20), 5);
  assert.equal(clampLimit('abc', 5, 20), 5);
  assert.equal(clampLimit(0, 5, 20), 1);
  assert.equal(clampLimit(-4, 5, 20), 1);
  assert.equal(clampLimit(500, 5, 20), 20);
  assert.equal(clampLimit(3.9, 5, 20), 3);
});

test('issue suggestions carry unique ids and known categories', () => {
  const issues = suggestGoodFirstIssues(['README.md']);
  const ids = issues.map((issue) => issue.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => /^[a-z0-9-]+$/.test(id)));

  const categories = new Set(getRoadmapCategories());
  assert.ok(issues.every((issue) => categories.has(issue.category)));
});

test('filter parsing round-trips and falls back on stale values', () => {
  const filters = parseFilters('?q=security+policy&category=demo-quality&status=todo');
  assert.deepEqual(filters, { query: 'security policy', category: 'Demo quality', status: 'todo' });
  assert.equal(buildFilterQuery(filters), '?q=security+policy&category=Demo+quality&status=todo');

  assert.deepEqual(parseFilters(''), { query: '', category: 'all', status: 'all' });
  assert.deepEqual(parseFilters('?category=Unknown&status=done'), { query: '', category: 'all', status: 'all' });
  assert.deepEqual(parseFilters('?category=security'), { query: '', category: 'Security', status: 'all' });
  assert.deepEqual(parseFilters(null), { query: '', category: 'all', status: 'all' });
  assert.equal(parseFilters(`?q=${'x'.repeat(200)}`).query.length, 80);
  assert.equal(buildFilterQuery({ query: '  ', category: 'all', status: 'all' }), '');
});

test('filterRoadmap filters by category, status and multi-token query', () => {
  const roadmap = buildMaintainerRoadmap(['README.md']);

  assert.equal(filterRoadmap(roadmap, {}).length, roadmap.length);

  const security = filterRoadmap(roadmap, { category: 'Security' });
  assert.deepEqual(security.map((group) => group.category), ['Security']);
  assert.ok(security[0].items.every((item) => item.id === 'security'));

  const todo = filterRoadmap(roadmap, { status: 'todo' });
  assert.ok(todo.every((group) => group.items.every((item) => item.status === 'todo')));

  const complete = filterRoadmap(roadmap, { status: 'complete' });
  assert.ok(complete.every((group) => group.items.every((item) => item.status === 'complete')));

  const query = filterRoadmap(roadmap, { query: 'accessibility statement' });
  assert.deepEqual(query.map((group) => group.category), ['Accessibility']);

  const none = filterRoadmap(roadmap, { query: 'zzzz-not-found' });
  assert.deepEqual(none, []);
});

test('filterIssues filters suggestions by category and query', () => {
  const issues = suggestGoodFirstIssues(['README.md']);

  const security = filterIssues(issues, { category: 'Security' });
  assert.ok(security.length >= 1);
  assert.ok(security.every((issue) => issue.category === 'Security'));

  const query = filterIssues(issues, { query: 'SECURITY' });
  assert.ok(query.length >= 1);
  assert.ok(query.every((issue) => /security/i.test(`${issue.title} ${issue.body} ${issue.labels.join(' ')}`)));

  assert.deepEqual(filterIssues(issues, { query: 'zzzz-not-found' }), []);
  assert.deepEqual(filterIssues(null, {}), []);
});

test('buildShareUrl keeps filter state and only accepts safe anchors', () => {
  const location = { origin: 'https://good-first-issues.vercel.app', pathname: '/' };

  assert.equal(
    buildShareUrl(location, { query: 'security', category: 'Security', status: 'todo' }, 'rec-security'),
    'https://good-first-issues.vercel.app/?q=security&category=Security&status=todo#rec-security',
  );
  assert.equal(buildShareUrl(location, {}, 'rec-ok'), 'https://good-first-issues.vercel.app/#rec-ok');
  assert.equal(
    buildShareUrl(location, {}, 'bad id" onclick="x'),
    'https://good-first-issues.vercel.app/',
  );
  assert.equal(buildShareUrl({ origin: 'null', pathname: '/index.html' }, {}), '/index.html');
});

test('buildDownloadFilename produces safe slugs', () => {
  assert.equal(buildDownloadFilename('Open Access UK repo'), 'open-access-uk-repo-launch-pack.md');
  assert.equal(buildDownloadFilename('  <script> alert(1) </script> '), 'script-alert-1-script-launch-pack.md');
  assert.equal(buildDownloadFilename('', 'onboarding'), 'open-access-uk-onboarding.md');
  assert.equal(buildDownloadFilename('x', ''), 'x-export.md');
});

test('markdown builders tolerate missing items', () => {
  assert.equal(buildIssueMarkdown(undefined), '');
  assert.equal(buildIssueMarkdown({}), '');
  assert.equal(buildCategoryIssueMarkdown(null), '');
  assert.match(buildCategoryIssueMarkdown({ category: 'Security', complete: 0, total: 1, items: [] }), /Labels: good first issue, security/);
});

test('contributor pack clamps limits and trims project names', () => {
  assert.equal(buildContributorOnboardingPack(['README.md'], { limit: 500 }).starterSequence.length, 10);
  assert.equal(buildContributorOnboardingPack(['README.md'], { limit: -2 }).starterSequence.length, 1);
  assert.equal(buildContributorOnboardingPack(['README.md'], {}).starterSequence.length, 5);

  const longName = buildContributorOnboardingPack([], { projectName: `  ${'N'.repeat(120)}  ` });
  assert.equal(longName.projectName.length, 80);
  assert.equal(buildContributorOnboardingPack([], { projectName: '   ' }).projectName, 'Open-source project');
});

test('roadmap categories are returned as a defensive copy', () => {
  const categories = getRoadmapCategories();
  categories.push('Mutated');
  assert.deepEqual(getRoadmapCategories(), ['Documentation', 'Accessibility', 'Security', 'Community', 'Demo quality']);
});

test('presets remain well formed', () => {
  assert.ok(fileListPresets.every((preset) => /^[a-z0-9-]+$/.test(preset.id)));
  assert.equal(new Set(fileListPresets.map((preset) => preset.id)).size, fileListPresets.length);
});
