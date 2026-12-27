export const checks = [
  {
    id: 'readme',
    category: 'Documentation',
    label: 'README',
    matches: ['README.md', 'README'],
    why: 'Explains what the project does, how to run it, and who it helps.',
    policyTodo: 'Add a README with setup, demo, support, and contribution entry points.',
  },
  {
    id: 'contributing',
    category: 'Community',
    label: 'CONTRIBUTING',
    matches: ['CONTRIBUTING.md', 'docs/CONTRIBUTING.md'],
    why: 'Gives new contributors a safe path from issue to pull request.',
    policyTodo: 'Create CONTRIBUTING.md with local setup, branch naming, tests, and review expectations.',
  },
  {
    id: 'license',
    category: 'Community',
    label: 'LICENSE',
    matches: ['LICENSE', 'LICENSE.md', 'COPYING'],
    why: 'Clarifies whether people can reuse, fork, and contribute.',
    policyTodo: 'Add an OSI-compatible license and note any separate content license.',
  },
  {
    id: 'security',
    category: 'Security',
    label: 'SECURITY',
    matches: ['SECURITY.md', '.github/SECURITY.md'],
    why: 'Shows how to report vulnerabilities privately.',
    policyTodo: 'Add SECURITY.md with supported versions and a private reporting contact.',
  },
  {
    id: 'code-of-conduct',
    category: 'Community',
    label: 'CODE_OF_CONDUCT',
    matches: ['CODE_OF_CONDUCT.md', '.github/CODE_OF_CONDUCT.md'],
    why: 'Sets conduct expectations before community problems appear.',
    policyTodo: 'Add a code of conduct and explain enforcement contact points.',
  },
  {
    id: 'accessibility',
    category: 'Accessibility',
    label: 'Accessibility statement',
    matches: ['ACCESSIBILITY.md', 'accessibility.md', 'docs/accessibility.md'],
    why: 'Makes inclusive contribution and product commitments visible.',
    policyTodo: 'Add accessibility statement, known limitations, keyboard checks, and reporting route.',
  },
  {
    id: 'issue-templates',
    category: 'Community',
    label: 'Issue templates',
    matches: [
      '.github/ISSUE_TEMPLATE/',
      '.github/ISSUE_TEMPLATE/bug_report.md',
      '.github/ISSUE_TEMPLATE/feature_request.md',
      '.github/ISSUE_TEMPLATE/bug_report.yml',
      '.github/ISSUE_TEMPLATE/feature_request.yml',
      '.github/ISSUE_TEMPLATE/config.yml',
    ],
    why: 'Collects consistent information without maintainer back-and-forth.',
    policyTodo: 'Add bug, feature, documentation, and good-first-issue templates.',
  },
  {
    id: 'good-first-label',
    category: 'Community',
    label: 'Good-first-issue labels',
    matches: ['labels.yml', '.github/labels.yml', 'good first issue', 'good-first-issue'],
    why: 'Lets beginners find scoped, low-risk work.',
    policyTodo: 'Create labels for good first issue, documentation, accessibility, tests, and help wanted.',
  },
  {
    id: 'roadmap',
    category: 'Documentation',
    label: 'Roadmap',
    matches: ['ROADMAP.md', 'docs/roadmap.md', 'roadmap'],
    why: 'Shows contributors what direction the project is taking.',
    policyTodo: 'Publish a short roadmap with now, next, later, and non-goals.',
  },
  {
    id: 'screenshots-demo',
    category: 'Demo quality',
    label: 'Screenshots or demo link',
    matches: ['demo', 'screenshot', 'screenshots/', 'public/demo', 'index.html'],
    why: 'Helps contributors understand the product before installing anything.',
    policyTodo: 'Add screenshots, a hosted demo link, or a static local demo path to the README.',
  },
  {
    id: 'beginner-docs',
    category: 'Documentation',
    label: 'Beginner-friendly docs',
    matches: ['docs/getting-started.md', 'GETTING_STARTED.md', 'quickstart', 'first contribution'],
    why: 'Reduces the hidden knowledge needed for a first pull request.',
    policyTodo: 'Add a getting-started guide with prerequisites, test command, and first task walkthrough.',
  },
];

export const currentGuidance = [
  {
    title: 'Use labels that GitHub can surface',
    detail: 'GitHub Docs says applying the good first issue label helps public repository issues become easier to find and may increase surfacing to contributors.',
    source: 'GitHub Docs labels guidance',
    url: 'https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/encouraging-helpful-contributions-to-your-project-with-labels'
  },
  {
    title: 'Put contribution guidance where GitHub can show it',
    detail: 'GitHub Docs says CONTRIBUTING.md can live in the repository root, docs, or .github folder, and GitHub surfaces it when people open issues or pull requests.',
    source: 'GitHub Docs contributor guidelines',
    url: 'https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors'
  },
  {
    title: 'Use structured issue forms',
    detail: 'GitHub issue forms can collect text inputs, dropdowns, checkboxes, and file uploads from contributors through files in .github/ISSUE_TEMPLATE.',
    source: 'GitHub Docs issue templates',
    url: 'https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository'
  },
  {
    title: 'Make social-impact repos discoverable',
    detail: 'GitHub for Good First Issue looks for civic or social-impact projects tagged help wanted or good first issue, with detailed README, CONTRIBUTING, and active maintenance.',
    source: 'GitHub Docs open source for good',
    url: 'https://docs.github.com/en/nonprofit/contributing-to-open-source-for-good/adding-an-open-source-project'
  }
];

const normalize = (value) => String(value ?? '').toLowerCase().trim().replace(/\\/g, '/');
const roadmapCategories = ['Documentation', 'Accessibility', 'Security', 'Community', 'Demo quality'];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Escape a value for safe interpolation into HTML text or attribute context.
 * Every value that reaches innerHTML must go through this function.
 */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));
}

/**
 * Normalise a pasted file/label list: accept arrays or comma/newline strings,
 * trim, drop blanks, de-duplicate case-insensitively, and cap the size so a
 * pasted wall of text cannot freeze the page.
 */
export function normalizeFileList(files) {
  const raw = Array.isArray(files) ? files : String(files ?? '').split(/[\n,]/);
  const seen = new Set();
  const result = [];
  for (const entry of raw) {
    if (typeof entry !== 'string' && typeof entry !== 'number') continue;
    const value = String(entry).trim().slice(0, 200);
    if (!value) continue;
    const key = normalize(value);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
    if (result.length >= 500) break;
  }
  return result;
}

export function clampLimit(value, fallback = 5, max = 20) {
  const parsed = value === undefined || value === null || value === '' ? NaN : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(Math.trunc(parsed), 1), max);
}

export function getRoadmapCategories() {
  return [...roadmapCategories];
}

const MAX_QUERY_LENGTH = 80;
const MAX_PROJECT_NAME_LENGTH = 80;
const FILTER_STATUSES = ['all', 'todo', 'complete'];

function normalizeProjectName(value, fallback = 'Open-source project') {
  return String(value ?? '').trim().slice(0, MAX_PROJECT_NAME_LENGTH) || fallback;
}

/**
 * Normalise filter input from URL params or UI controls into a canonical shape.
 * Unknown categories/statuses fall back to "all" so stale bookmarks never
 * break the page or widen results unexpectedly.
 */
function normalizeFilters(filters) {
  const value = filters && typeof filters === 'object' ? filters : {};
  const query = String(value.query ?? '').trim().slice(0, MAX_QUERY_LENGTH);
  const rawCategory = normalize(value.category ?? 'all');
  let category = 'all';
  if (rawCategory && rawCategory !== 'all') {
    const slugged = rawCategory.replace(/\s+/g, '-');
    category = roadmapCategories.find((item) => {
      const normalized = normalize(item);
      return normalized === rawCategory || normalized.replace(/\s+/g, '-') === slugged;
    }) || 'all';
  }
  const rawStatus = normalize(value.status ?? 'all');
  const status = FILTER_STATUSES.includes(rawStatus) ? rawStatus : 'all';
  return { query, category, status };
}

export function parseFilters(search = '') {
  const params = new URLSearchParams(String(search ?? '').replace(/^\?/, ''));
  return normalizeFilters({
    query: params.get('q') ?? '',
    category: params.get('category') ?? 'all',
    status: params.get('status') ?? 'all',
  });
}

export function buildFilterQuery(filters = {}) {
  const active = normalizeFilters(filters);
  const params = new URLSearchParams();
  if (active.query) params.set('q', active.query);
  if (active.category !== 'all') params.set('category', active.category);
  if (active.status !== 'all') params.set('status', active.status);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function filterRoadmap(roadmap, filters = {}) {
  const active = normalizeFilters(filters);
  const tokens = active.query.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = Array.isArray(roadmap) ? roadmap : [];
  return groups
    .filter((group) => active.category === 'all' || normalize(group?.category) === normalize(active.category))
    .map((group) => ({
      ...group,
      items: (Array.isArray(group?.items) ? group.items : []).filter((item) => {
        if (active.status !== 'all' && item?.status !== active.status) return false;
        if (!tokens.length) return true;
        const haystack = [item?.id, item?.title, item?.why, ...(item?.labels || []), ...(item?.acceptanceCriteria || [])]
          .map((part) => normalize(part))
          .join(' ');
        return tokens.every((token) => haystack.includes(token));
      }),
    }))
    .filter((group) => group.items.length > 0);
}

export function filterIssues(issues, filters = {}) {
  const active = normalizeFilters(filters);
  const tokens = active.query.toLowerCase().split(/\s+/).filter(Boolean);
  return (Array.isArray(issues) ? issues : []).filter((issue) => {
    if (active.category !== 'all' && normalize(issue?.category) !== normalize(active.category)) return false;
    if (!tokens.length) return true;
    const haystack = [issue?.id, issue?.title, issue?.body, ...(issue?.labels || [])]
      .map((part) => normalize(part))
      .join(' ');
    return tokens.every((token) => haystack.includes(token));
  });
}

export function buildShareUrl(locationLike, filters = {}, targetId = '') {
  const origin = String(locationLike?.origin ?? '').replace(/^null$/i, '');
  const pathname = String(locationLike?.pathname || '/');
  const safePath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const search = buildFilterQuery(filters);
  const id = String(targetId || '');
  const hash = /^[a-z0-9-]{1,80}$/.test(id) ? `#${id}` : '';
  return `${origin}${safePath}${search}${hash}`;
}

export function buildDownloadFilename(projectName, suffix = 'launch-pack') {
  const slug = String(projectName ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const cleanSuffix = String(suffix ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `${slug || 'open-access-uk'}-${cleanSuffix || 'export'}.md`;
}

export const fileListPresets = [
  {
    id: 'empty-static',
    name: 'Empty static starter',
    description: 'A brand-new static project with only an HTML entry point and no maintainer files yet.',
    files: ['index.html', 'styles.css', 'src/app.js'],
  },
  {
    id: 'basic-community',
    name: 'Basic community repo',
    description: 'A small open-source repo with core reuse and contribution documents started.',
    files: ['README.md', 'LICENSE', 'CONTRIBUTING.md', 'index.html'],
  },
  {
    id: 'civic-beta',
    name: 'Civic beta project',
    description: 'A public-service beta with accessibility, security, and issue routing partly in place.',
    files: [
      'README.md',
      'LICENSE',
      'CONTRIBUTING.md',
      'ACCESSIBILITY.md',
      'SECURITY.md',
      '.github/ISSUE_TEMPLATE/bug_report.md',
      'public/demo/index.html',
    ],
  },
  {
    id: 'maintainer-ready',
    name: 'Maintainer-ready repo',
    description: 'A mature starter state with governance, templates, labels, roadmap, and onboarding docs.',
    files: [
      'README.md',
      'LICENSE',
      'CONTRIBUTING.md',
      'SECURITY.md',
      'CODE_OF_CONDUCT.md',
      'ACCESSIBILITY.md',
      '.github/ISSUE_TEMPLATE/bug_report.md',
      '.github/ISSUE_TEMPLATE/feature_request.md',
      '.github/labels.yml',
      'ROADMAP.md',
      'docs/getting-started.md',
      'index.html',
    ],
  },
];

function matchesSignal(file, needle) {
  const normalizedFile = normalize(file);
  const normalizedNeedle = normalize(needle);
  if (!normalizedFile || !normalizedNeedle) return false;
  const needlePath = normalizedNeedle.replace(/\/+$/, '');
  if (normalizedFile === needlePath) return true;
  if (normalizedFile.endsWith(`/${needlePath}`)) return true;
  if (normalizedFile.startsWith(`${needlePath}/`)) return true;
  // Labels and README clues (e.g. "good first issue") are matched as whole
  // words so "demo" does not match "demolition.md".
  if (!normalizedNeedle.includes('.') && !normalizedNeedle.includes('/')) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(normalizedNeedle)}([^a-z0-9]|$)`);
    return pattern.test(normalizedFile);
  }
  return false;
}

function hasMatch(files, check) {
  const list = Array.isArray(files) ? files : [files];
  return check.matches.some((needle) => list.some((file) => matchesSignal(file, needle)));
}

export function analyzeRepoReadiness(files) {
  const present = [];
  const missing = [];
  const list = normalizeFileList(files);

  for (const check of checks) {
    const target = hasMatch(list, check) ? present : missing;
    target.push(check);
  }

  return {
    score: Math.round((present.length / checks.length) * 100),
    present,
    missing,
    total: checks.length,
  };
}

export function scoreRepoReadiness(files) {
  const analysis = analyzeRepoReadiness(files);
  return {
    score: analysis.score,
    missing: analysis.missing.map((check) => check.label),
  };
}

export function suggestGoodFirstIssues(files) {
  const analysis = analyzeRepoReadiness(files);
  const suggestions = analysis.missing.map((check) => ({
    id: check.id,
    category: check.category,
    title: `Add ${check.label} contributor guidance`,
    labels: ['good first issue', 'documentation'],
    body: `${check.why} Suggested task: ${check.policyTodo}`,
  }));

  suggestions.push(
    {
      id: 'starter-issues',
      category: 'Community',
      title: 'Write three small starter issues from the roadmap',
      labels: ['good first issue', 'help wanted'],
      body: 'Create beginner-safe issues with context, changed files, acceptance criteria, and test commands.',
    },
    {
      id: 'demo-walkthrough',
      category: 'Documentation',
      title: 'Add a no-backend demo walkthrough to the README',
      labels: ['good first issue', 'documentation'],
      body: 'Document how to open the static demo, what to click first, and how to verify the browser-only workflow.',
    },
  );

  return suggestions.slice(0, 8);
}

export function suggestPolicyTodos(files) {
  return analyzeRepoReadiness(files).missing.map((check) => check.policyTodo);
}

export function buildMaintainerRoadmap(files) {
  const analysis = analyzeRepoReadiness(files);
  const presentIds = new Set(analysis.present.map((check) => check.id));

  return roadmapCategories.map((category) => {
    const items = checks
      .filter((check) => check.category === category)
      .map((check) => {
        const complete = presentIds.has(check.id);
        return {
          id: check.id,
          title: complete ? `Keep ${check.label} current` : check.policyTodo,
          status: complete ? 'complete' : 'todo',
          labels: ['good first issue', category.toLowerCase().replace(/\s+/g, '-')],
          why: check.why,
          acceptanceCriteria: complete
            ? [`${check.label} remains easy to find`, 'Links and instructions still match the current project']
            : [`Add or update ${check.label}`, 'Include clear owner, setup, verification, or reporting details'],
        };
      });

    return {
      category,
      complete: items.filter((item) => item.status === 'complete').length,
      total: items.length,
      items,
    };
  });
}

export function buildIssueMarkdown(item) {
  if (!item || typeof item !== 'object' || !item.title) return '';
  const labels = Array.isArray(item.labels) ? item.labels : [];
  const acceptanceCriteria = Array.isArray(item.acceptanceCriteria) ? item.acceptanceCriteria : [];
  return [
    '## Summary',
    item.title,
    '',
    '## Why this helps',
    item.why,
    '',
    '## Acceptance criteria',
    ...acceptanceCriteria.map((criterion) => `- [ ] ${criterion}`),
    '',
    '## Suggested labels',
    `Labels: ${labels.join(', ')}`,
  ].join('\n');
}

export function buildCategoryIssueMarkdown(group) {
  if (!group || typeof group !== 'object') return '';
  const items = Array.isArray(group.items) ? group.items : [];
  const categoryLabel = String(group.category || 'General').toLowerCase().replace(/\s+/g, '-');
  return [
    `## ${group.category} starter backlog`,
    `${group.complete}/${group.total} maintainer signals are already present. Use this issue to split or track beginner-safe improvements in this category.`,
    '',
    '## Recommendations',
    ...items.map((item) => `- [ ] ${item.title}`),
    '',
    '## Acceptance criteria',
    '- [ ] Each selected task has a clear owner, changed files, and verification command',
    '- [ ] Completed items link to merged pull requests or follow-up issues',
    '',
    '## Suggested labels',
    `Labels: good first issue, ${categoryLabel}`,
  ].join('\n');
}

export function buildContributorOnboardingPack(files, options = {}) {
  const projectName = normalizeProjectName(options.projectName, 'Open-source project');
  const roadmap = buildMaintainerRoadmap(files);
  const todoItems = roadmap
    .flatMap((group) => group.items.map((item) => ({ ...item, category: group.category })))
    .filter((item) => item.status === 'todo');
  const starterSequence = todoItems.slice(0, clampLimit(options.limit, 5, 20)).map((item, index) => ({
    step: index + 1,
    title: item.title,
    category: item.category,
    labels: item.labels,
    acceptanceCriteria: item.acceptanceCriteria,
    why: item.why,
  }));
  const readiness = analyzeRepoReadiness(files);
  const firstIssue = starterSequence[0] || {
    step: 1,
    title: 'Refresh starter contributor documentation',
    category: 'Documentation',
    labels: ['good first issue', 'documentation'],
    acceptanceCriteria: ['Confirm setup commands still work', 'Link to the hosted or local demo'],
    why: 'Even mature repositories need current beginner documentation.',
  };

  return {
    projectName,
    readinessScore: readiness.score,
    starterSequence,
    suggestedFirstIssue: firstIssue,
    markdown: [
      `# ${projectName} contributor onboarding pack`,
      '',
      `Readiness score: ${readiness.score}%`,
      '',
      '## Start here',
      '1. Read the README and open the local or hosted demo.',
      '2. Pick one small issue from the sequence below.',
      '3. Comment with the files you expect to touch and the verification command you will run.',
      '',
      '## Suggested first issue',
      `Title: ${firstIssue.title}`,
      `Labels: ${firstIssue.labels.join(', ')}`,
      '',
      '## Beginner-safe issue sequence',
      ...(starterSequence.length
        ? starterSequence.flatMap((item) => [
          `${item.step}. ${item.title}`,
          `   Category: ${item.category}`,
          `   Labels: ${item.labels.join(', ')}`,
          `   Acceptance: ${item.acceptanceCriteria.join('; ')}`,
        ])
        : ['1. Keep maintainer files current and verify the demo still works.']),
      '',
      '## Maintainer note',
      'Keep each starter task small, name the expected files, and include one clear verification command.',
    ].join('\n'),
  };
}

export function buildMaintainerLaunchPack(files, options = {}) {
  const projectName = normalizeProjectName(options.projectName, 'Open-source project');
  const analysis = analyzeRepoReadiness(files);
  const onboarding = buildContributorOnboardingPack(files, { projectName, limit: options.limit });
  const roadmap = buildMaintainerRoadmap(files);
  const missingLabels = [...new Set(
    roadmap.flatMap((group) => group.items)
      .filter((item) => item.status === 'todo')
      .flatMap((item) => item.labels)
  )].sort();

  return {
    title: `${projectName} maintainer launch pack`,
    missingLabels,
    markdown: [
      `# ${projectName} maintainer launch pack`,
      '',
      'Generated locally in the browser. Nothing was sent to a server.',
      '',
      `Readiness score: ${analysis.score}%`,
      '',
      '## Launch checklist',
      '- [ ] Confirm README setup and demo instructions.',
      '- [ ] Publish contribution, accessibility, security, and conduct routes.',
      '- [ ] Add beginner-safe issues with labels and acceptance criteria.',
      '- [ ] Link screenshots, hosted demo, or local demo path.',
      '- [ ] Add repository topics, such as civic-tech, accessibility, legaltech, or public-services, when they accurately describe the project.',
      '',
      '## Current source notes',
      ...currentGuidance.map((item) => `- ${item.title}: ${item.detail} Source: ${item.url}`),
      '',
      '## Suggested labels',
      ...missingLabels.map((label) => `- ${label}`),
      '',
      '## Contributor onboarding',
      onboarding.markdown
    ].join('\n')
  };
}
