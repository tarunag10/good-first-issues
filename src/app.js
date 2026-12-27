import {
  analyzeRepoReadiness,
  buildCategoryIssueMarkdown,
  buildContributorOnboardingPack,
  buildDownloadFilename,
  buildFilterQuery,
  buildIssueMarkdown,
  buildMaintainerLaunchPack,
  buildMaintainerRoadmap,
  buildShareUrl,
  currentGuidance,
  escapeHtml,
  fileListPresets,
  filterIssues,
  filterRoadmap,
  getRoadmapCategories,
  normalizeFileList,
  parseFilters,
  suggestGoodFirstIssues,
  suggestPolicyTodos,
} from './helper.js';

const PROJECT_NAME = 'Open Access UK repo';
const input = document.querySelector('#files');
const output = document.querySelector('#output');
const sample = document.querySelector('#sample');
const presets = document.querySelector('#presets');
const savedExamples = document.querySelector('#saved-examples');
const currentGuidanceMount = document.querySelector('#current-guidance');
const filterForm = document.querySelector('#filters');
const filterQuery = document.querySelector('#filter-query');
const filterCategory = document.querySelector('#filter-category');
const filterStatus = document.querySelector('#filter-status');
const clearFilters = document.querySelector('#clear-filters');
const filterSummary = document.querySelector('#filter-summary');
const statusRegion = document.querySelector('#status');
const copyFallback = document.querySelector('#copy-fallback');
const copyFallbackText = document.querySelector('#copy-fallback-text');
const savedExamplesKey = 'open-access-uk:saved-file-list-examples';

let activeFilters = parseFilters(window.location.search);

const sampleFiles = `README.md
LICENSE
CONTRIBUTING.md
ACCESSIBILITY.md
index.html
.github/ISSUE_TEMPLATE/bug_report.md
.github/labels.yml`;

function parseFiles() {
  return normalizeFileList(input.value);
}

function announce(message, isError = false) {
  if (!statusRegion) return;
  statusRegion.textContent = message;
  statusRegion.classList.toggle('is-error', Boolean(isError));
}

function renderList(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function renderIssues(issues) {
  if (!issues.length) return '<p class="empty-state">No issue suggestions match these filters.</p>';
  return issues.map((issue) => `<article class="card" id="suggestion-${escapeHtml(issue.id)}">
    <h3>${escapeHtml(issue.title)}</h3>
    <p>${escapeHtml(issue.body)}</p>
    <p class="keywords"><strong>Labels:</strong> ${escapeHtml(issue.labels.join(', '))}</p>
    <div class="card-actions">
      <button type="button" class="secondary copy-suggestion" data-issue-id="${escapeHtml(issue.id)}">Copy issue text</button>
      <button type="button" class="secondary copy-issue-link" data-issue-id="${escapeHtml(issue.id)}">Copy issue link</button>
    </div>
  </article>`).join('');
}

function renderRoadmap(roadmap) {
  if (!roadmap.length) return '<p class="empty-state">No roadmap tasks match these filters.</p>';
  return roadmap.map((group) => `<section class="recommendation-group">
    <h4>${escapeHtml(group.category)} <span>${escapeHtml(`${group.complete}/${group.total}`)}</span></h4>
    <button type="button" class="secondary copy-category" data-category="${escapeHtml(group.category)}">Copy category issue</button>
    <ul>${group.items.map((item) => `<li id="rec-${escapeHtml(item.id)}">
      <strong>${item.status === 'complete' ? 'Done' : 'Next'}:</strong> ${escapeHtml(item.title)}
      <p>${escapeHtml(item.why)}</p>
      <p class="keywords"><strong>Acceptance:</strong> ${escapeHtml(item.acceptanceCriteria.join('; '))}</p>
      <div class="card-actions">
        <button type="button" class="secondary copy-recommendation" data-item="${escapeHtml(item.id)}">Copy issue text</button>
        <button type="button" class="secondary copy-recommendation-link" data-item="${escapeHtml(item.id)}">Copy issue link</button>
      </div>
    </li>`).join('')}</ul>
  </section>`).join('');
}

function loadSavedExamples() {
  let raw;
  try {
    raw = localStorage.getItem(savedExamplesKey) || '[]';
  } catch {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((example) => example && Array.isArray(example.files))
      .slice(0, 12)
      .map((example) => ({
        id: String(example.id || `saved-${Date.now()}`).slice(0, 80),
        name: String(example.name || 'Saved file list').slice(0, 120),
        files: example.files.slice(0, 500).map((file) => String(file).slice(0, 200)).filter(Boolean),
      }));
  } catch {
    return [];
  }
}

function storageWorks() {
  try {
    const probe = 'open-access-uk:storage-probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

function saveCurrentExample() {
  const files = parseFiles();
  if (files.length === 0) {
    announce('Add at least one file or label before saving.', true);
    return;
  }
  if (!storageWorks()) {
    announce('Could not save: browser storage is unavailable.', true);
    return;
  }
  try {
    const examples = [{
      id: `saved-${Date.now()}`,
      name: `Saved example ${new Date().toLocaleString()}`,
      files,
    }, ...loadSavedExamples()].slice(0, 5);
    localStorage.setItem(savedExamplesKey, JSON.stringify(examples));
  } catch {
    announce('Could not save: browser storage is full or blocked.', true);
    return;
  }
  renderSavedExamples();
  announce('Saved the current file list.');
}

function renderPresetButtons() {
  presets.innerHTML = `<h2>Starter presets</h2>
    ${fileListPresets.map((preset) => `<button type="button" class="secondary preset" data-preset="${escapeHtml(preset.id)}">${escapeHtml(preset.name)}</button>`).join('')}
    <button id="save-example" type="button">Save current list</button>`;

  for (const button of document.querySelectorAll('.preset')) {
    button.addEventListener('click', () => {
      const preset = fileListPresets.find((item) => item.id === button.dataset.preset);
      if (!preset) return;
      input.value = preset.files.join('\n');
      update();
      input.focus();
    });
  }

  document.querySelector('#save-example').addEventListener('click', saveCurrentExample);
}

function renderSavedExamples() {
  const examples = loadSavedExamples();
  savedExamples.innerHTML = `<h2>Saved examples</h2>
    ${examples.length
    ? examples.map((example) => `<button type="button" class="secondary saved-example" data-example="${escapeHtml(example.id)}">${escapeHtml(example.name)}</button>`).join('') +
      '<button id="clear-examples" type="button" class="secondary">Clear examples</button>'
    : '<p>No saved file lists yet.</p>'}`;

  for (const button of document.querySelectorAll('.saved-example')) {
    button.addEventListener('click', () => {
      const example = examples.find((item) => item.id === button.dataset.example);
      if (!example) return;
      input.value = example.files.join('\n');
      update();
      input.focus();
    });
  }

  const clear = document.querySelector('#clear-examples');
  if (clear) {
    clear.addEventListener('click', () => {
      try {
        localStorage.removeItem(savedExamplesKey);
      } catch {
        announce('Could not clear saved examples.', true);
        return;
      }
      renderSavedExamples();
      announce('Cleared saved examples.');
    });
  }
}

function renderCurrentGuidance() {
  currentGuidanceMount.innerHTML = currentGuidance.map((item) => `<article class="card">
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.detail)}</p>
    <a href="${escapeHtml(item.url)}" rel="noreferrer">${escapeHtml(item.source)}</a>
  </article>`).join('');
}

async function copyText(value) {
  const text = String(value ?? '');
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission or secure-context failures fall through to the legacy path.
    }
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
  if (typeof document.execCommand !== 'function') return false;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.className = 'copy-buffer';
  document.body.append(area);
  let copied = false;
  try {
    area.select();
    if (typeof area.setSelectionRange === 'function') area.setSelectionRange(0, area.value.length);
    copied = document.execCommand('copy') === true;
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

function showManualCopy(text) {
  if (!copyFallback || !copyFallbackText) return;
  copyFallbackText.value = text;
  copyFallback.hidden = false;
  copyFallbackText.focus();
  if (typeof copyFallbackText.select === 'function') copyFallbackText.select();
}

function hideManualCopy() {
  if (!copyFallback) return;
  copyFallback.hidden = true;
}

async function copyWithFeedback(value, successMessage) {
  const text = String(value ?? '');
  if (!text) {
    announce('Nothing to copy yet.', true);
    return false;
  }
  const copied = await copyText(text);
  if (copied) {
    hideManualCopy();
    announce(successMessage);
    return true;
  }
  showManualCopy(text);
  announce('Copy failed — the text is selected in the fallback box.', true);
  return false;
}

function downloadText(filename, text) {
  if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return false;
  }
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.hidden = true;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return true;
}

function populateCategoryFilter() {
  if (!filterCategory) return;
  for (const category of getRoadmapCategories()) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    filterCategory.append(option);
  }
}

function writeFiltersToControls() {
  if (filterQuery) filterQuery.value = activeFilters.query;
  if (filterCategory) {
    filterCategory.value = activeFilters.category;
    if (filterCategory.value !== activeFilters.category) filterCategory.value = 'all';
  }
  if (filterStatus) filterStatus.value = activeFilters.status;
}

function readFiltersFromControls() {
  return {
    query: filterQuery ? filterQuery.value : '',
    category: filterCategory ? filterCategory.value : 'all',
    status: filterStatus ? filterStatus.value : 'all',
  };
}

function applyFilters(next = {}, { syncControls = false } = {}) {
  activeFilters = parseFilters(buildFilterQuery({
    query: next.query,
    category: next.category,
    status: next.status,
  }));
  if (syncControls) writeFiltersToControls();
  try {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${buildFilterQuery(activeFilters)}${window.location.hash}`,
    );
  } catch {
    // History can be unavailable (sandboxed frames, file URLs); filters still work locally.
  }
  update();
}

function bindFilterEvents() {
  if (filterForm) {
    filterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      applyFilters(readFiltersFromControls());
    });
  }
  if (filterQuery) {
    filterQuery.addEventListener('input', () => applyFilters(readFiltersFromControls()));
  }
  if (filterCategory) {
    filterCategory.addEventListener('change', () => applyFilters(readFiltersFromControls()));
  }
  if (filterStatus) {
    filterStatus.addEventListener('change', () => applyFilters(readFiltersFromControls()));
  }
  if (clearFilters) {
    clearFilters.addEventListener('click', () => {
      applyFilters({ query: '', category: 'all', status: 'all' }, { syncControls: true });
      if (filterQuery) filterQuery.focus();
    });
  }
}

function update() {
  const files = parseFiles();
  const analysis = analyzeRepoReadiness(files);
  const todos = suggestPolicyTodos(files);
  const roadmap = buildMaintainerRoadmap(files);
  const issues = suggestGoodFirstIssues(files);
  const onboardingPack = buildContributorOnboardingPack(files, { projectName: PROJECT_NAME });
  const launchPack = buildMaintainerLaunchPack(files, { projectName: PROJECT_NAME });

  const visibleRoadmap = filterRoadmap(roadmap, activeFilters);
  const visibleIssues = filterIssues(issues, activeFilters);
  const roadmapTotal = roadmap.reduce((count, group) => count + group.items.length, 0);
  const roadmapVisible = visibleRoadmap.reduce((count, group) => count + group.items.length, 0);

  if (filterSummary) {
    filterSummary.textContent = `Showing ${roadmapVisible} of ${roadmapTotal} roadmap tasks and ${visibleIssues.length} of ${issues.length} issue suggestions.`;
  }

  output.innerHTML = `<h2>Readiness score: ${analysis.score}%</h2>
    <p>${analysis.present.length} of ${analysis.total} maintainer signals found.</p>
    <h3>Found</h3>
    <ul>${renderList(analysis.present.map((check) => check.label)) || '<li>Nothing yet</li>'}</ul>
    <h3>Grouped roadmap checklist</h3>
    ${renderRoadmap(visibleRoadmap)}
    <h3>Policy and documentation TODOs</h3>
    <ul>${renderList(todos) || '<li>No obvious policy gaps.</li>'}</ul>
    <h3>Contributor onboarding pack</h3>
    <article class="card">
      <p>Suggested first issue: <strong>${escapeHtml(onboardingPack.suggestedFirstIssue.title)}</strong></p>
      <label for="onboarding-pack">Onboarding pack markdown</label>
      <textarea id="onboarding-pack" readonly>${escapeHtml(onboardingPack.markdown)}</textarea>
      <div class="card-actions">
        <button id="copy-onboarding-pack" type="button" class="secondary">Copy onboarding pack</button>
        <button id="copy-launch-pack" type="button" class="secondary">Copy launch pack</button>
        <button id="download-launch-pack" type="button" class="secondary">Download launch pack (.md)</button>
      </div>
    </article>
    <h3>Good-first-issue suggestions</h3>
    <div class="cards">${renderIssues(visibleIssues)}</div>`;

  const issueById = (id) => issues.find((issue) => issue.id === id);
  const roadmapByCategory = (category) => roadmap.find((group) => group.category === category);
  const roadmapItemById = (id) => roadmap.flatMap((group) => group.items).find((item) => item.id === id);

  for (const button of output.querySelectorAll('.copy-category')) {
    button.addEventListener('click', async () => {
      const group = roadmapByCategory(button.dataset.category);
      await copyWithFeedback(buildCategoryIssueMarkdown(group), 'Category issue markdown copied.');
    });
  }

  for (const button of output.querySelectorAll('.copy-recommendation')) {
    button.addEventListener('click', async () => {
      const item = roadmapItemById(button.dataset.item);
      await copyWithFeedback(buildIssueMarkdown(item), 'Issue markdown copied.');
    });
  }

  for (const button of output.querySelectorAll('.copy-recommendation-link')) {
    button.addEventListener('click', async () => {
      const item = roadmapItemById(button.dataset.item);
      if (!item) return;
      await copyWithFeedback(
        buildShareUrl(window.location, activeFilters, `rec-${item.id}`),
        'Issue link copied.',
      );
    });
  }

  for (const button of output.querySelectorAll('.copy-issue-link')) {
    button.addEventListener('click', async () => {
      const issue = issueById(button.dataset.issueId);
      if (!issue) return;
      await copyWithFeedback(
        buildShareUrl(window.location, activeFilters, `suggestion-${issue.id}`),
        'Issue link copied.',
      );
    });
  }

  for (const button of output.querySelectorAll('.copy-suggestion')) {
    button.addEventListener('click', async () => {
      const issue = issueById(button.dataset.issueId);
      if (!issue) return;
      await copyWithFeedback([
        '## Summary',
        issue.title,
        '',
        '## Task',
        issue.body,
        '',
        '## Suggested labels',
        `Labels: ${issue.labels.join(', ')}`,
      ].join('\n'), 'Issue markdown copied.');
    });
  }

  document.querySelector('#copy-onboarding-pack').addEventListener('click', async () => {
    await copyWithFeedback(onboardingPack.markdown, 'Onboarding pack copied.');
  });

  document.querySelector('#copy-launch-pack').addEventListener('click', async () => {
    await copyWithFeedback(launchPack.markdown, 'Launch pack copied.');
  });

  document.querySelector('#download-launch-pack').addEventListener('click', async () => {
    const filename = buildDownloadFilename(PROJECT_NAME, 'launch-pack');
    if (downloadText(filename, launchPack.markdown)) {
      announce(`Downloaded ${filename}.`);
      return;
    }
    announce('Download is not available in this browser — copied the launch pack instead.', true);
    await copyWithFeedback(launchPack.markdown, `Launch pack copied as ${filename}.`);
  });
}

sample.addEventListener('click', () => {
  input.value = sampleFiles;
  update();
  input.focus();
});

input.addEventListener('input', update);

populateCategoryFilter();
writeFiltersToControls();
bindFilterEvents();
renderPresetButtons();
renderSavedExamples();
renderCurrentGuidance();
update();
