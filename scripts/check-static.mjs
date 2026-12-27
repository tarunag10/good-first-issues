import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const fail = (message) => {
  throw new Error(message);
};

if (!html.includes('<main')) fail('Missing <main landmark');
if (!html.includes('<label') && !html.includes('aria-label') && !html.includes('aria-labelledby')) {
  fail('Missing accessible labelling marker');
}
if (!html.includes('aria-')) fail('Missing ARIA marker for dynamic UI');
if (!/<html[^>]*\slang="[a-z-]+"/i.test(html)) fail('Missing lang attribute on <html>');
if (!/<meta[^>]*name="viewport"/i.test(html)) fail('Missing viewport meta tag');
if (!/class="skip-link"[^>]*href="#main"/.test(html)) fail('Missing skip link to #main');
if (!/<main[^>]*id="main"/.test(html)) fail('Missing focus target id="main" on <main>');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
if (duplicateIds.length) fail(`Duplicate id attributes: ${duplicateIds.join(', ')}`);

const missingAnchors = [...new Set(
  [...html.matchAll(/href="#([^"]+)"/g)]
    .map((match) => match[1])
    .filter((anchor) => !ids.includes(anchor)),
)];
if (missingAnchors.length) fail(`Unresolved in-page anchors: ${missingAnchors.join(', ')}`);

const localAssets = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)]
  .map((match) => match[1])
  .filter((value) => !/^(https?:)?\/\//.test(value) && !value.startsWith('data:') && !value.startsWith('mailto:'));
for (const asset of localAssets) {
  if (!fs.existsSync(asset)) fail(`Missing local asset: ${asset}`);
}

const jsonLdBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1]);
if (!jsonLdBlocks.length) fail('Missing JSON-LD structured data');
for (const block of jsonLdBlocks) {
  let data;
  try {
    data = JSON.parse(block);
  } catch (error) {
    fail(`Invalid JSON-LD: ${error.message}`);
  }
  if (data['@context'] !== 'https://schema.org') fail('JSON-LD @context must be https://schema.org');
  if (!data['@type']) fail('JSON-LD missing @type');
  if (!data.name) fail('JSON-LD missing name');
  if (data.url && !data.url.startsWith('https://')) fail('JSON-LD url must be https');
}

console.log('Static accessibility smoke check passed');
