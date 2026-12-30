import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Content Freshness, Quality & Technical SEO Audit Queue
 * Safe read-only diagnostic — never modifies factual conversion data automatically.
 * Usage: node scripts/audit-seo-content.mjs
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ingredients = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'ingredients.json'), 'utf8')
);
const substitutions = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'substitutions.json'), 'utf8')
);
const pans = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'pans.json'), 'utf8')
);
const config = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'programmaticConfig.json'), 'utf8')
);

const localeDir = path.join(ROOT, 'src', 'data', 'locales');
const localeFiles = fs.readdirSync(localeDir).filter((f) => f.endsWith('.json')).sort();

const issues = [];
const queue = [];

// 1. Check ingredient data richness & thin-content risk
let thinDensityNotes = 0;
let thinScoopNotes = 0;
let missingAliases = 0;
let zeroSubstitutes = 0;

for (const ing of ingredients) {
  if (!ing.densityNotes || ing.densityNotes.length < 40) {
    thinDensityNotes += 1;
    queue.push({ type: 'thin_copy', target: `ingredients.json:${ing.slug}`, detail: 'densityNotes < 40 chars' });
  }
  if (!ing.scoopVsSiftNote || ing.scoopVsSiftNote.length < 40) {
    thinScoopNotes += 1;
    queue.push({ type: 'thin_copy', target: `ingredients.json:${ing.slug}`, detail: 'scoopVsSiftNote < 40 chars' });
  }
  if (!Array.isArray(ing.aliases) || ing.aliases.length === 0) {
    missingAliases += 1;
  }
  if (!Array.isArray(ing.substitutes) || ing.substitutes.length === 0) {
    zeroSubstitutes += 1;
    queue.push({ type: 'missing_link', target: `ingredients.json:${ing.slug}`, detail: 'no substitutes linked' });
  }
}

// 2. Check substitutions completeness
let missingSubSlugs = 0;
for (const sub of substitutions) {
  if (!sub.ingredientSlug) missingSubSlugs += 1;
  if (!Array.isArray(sub.options) || sub.options.length < 2) {
    queue.push({ type: 'shallow_entry', target: `substitutions.json:${sub.id}`, detail: '< 2 swap options' });
  }
}

// 3. Check locale key parity vs en.json
const enDict = JSON.parse(fs.readFileSync(path.join(localeDir, 'en.json'), 'utf8'));
function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, next));
    } else {
      keys.push(next);
    }
  }
  return keys;
}
const enKeys = new Set(flattenKeys(enDict));
const localeGaps = [];
for (const file of localeFiles) {
  if (file === 'en.json') continue;
  const dict = JSON.parse(fs.readFileSync(path.join(localeDir, file), 'utf8'));
  const keys = new Set(flattenKeys(dict));
  const missing = [...enKeys].filter((k) => !keys.has(k));
  if (missing.length > 0) {
    localeGaps.push({ locale: file, missing });
    issues.push(`${file} missing ${missing.length} dictionary keys: ${missing.slice(0, 5).join(', ')}`);
  }
}

// 4. Check outdated "Five essential" copy across locales
const staleToolCountHits = [];
for (const file of localeFiles) {
  const text = fs.readFileSync(path.join(localeDir, file), 'utf8');
  if (/"toolsHeading":\s*"(Five|Cinco|Cinq|Fünf|Cinque|पाँच|5|5가지|Lima|Beş)\b/i.test(text)) {
    staleToolCountHits.push(file);
  }
}

// 5. Check orphan programmatic routes vs sitemap-en.xml
const sitemapEn = fs.existsSync(path.join(ROOT, 'public', 'sitemap-en.xml'))
  ? fs.readFileSync(path.join(ROOT, 'public', 'sitemap-en.xml'), 'utf8')
  : '';
const sitemapCount = (sitemapEn.match(/<loc>/g) || []).length;

// 6. Check freshness timestamp presence in TrustPage
const trustSrc = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'TrustPage.tsx'), 'utf8');
const hasLastVerified = /Last verified/i.test(trustSrc);

// 7. Check external links / static assets safety
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const externalHosts = [...new Set([...html.matchAll(/https:\/\/([^/"'\s]+)/g)].map((m) => m[1]))];

const report = {
  generatedAt: new Date().toISOString().split('T')[0],
  inventory: {
    ingredients: ingredients.length,
    substitutions: substitutions.length,
    pans: pans.length,
    locales: localeFiles.length,
    routesPerLocale: sitemapCount,
    totalSitemapUrls: sitemapCount * localeFiles.length,
    volumePairs: config.topVolumeIngredients.length * config.cupQuantities.length,
    reversePairs: config.topReverseIngredients.length * config.gramQuantities.length,
    ovenPairs: config.ovenPairs.length,
    panComparisons: config.panComparisons.length,
  },
  contentQuality: {
    thinDensityNotes,
    thinScoopNotes,
    missingAliases,
    zeroSubstitutes,
    missingSubstitutionIngredientSlugs: missingSubSlugs,
    staleToolCountLocales: staleToolCountHits,
    trustPagesLastVerifiedPresent: hasLastVerified,
  },
  localeParityIssues: localeGaps,
  externalHostsInIndexHtml: externalHosts,
  updateQueueCount: queue.length,
  sampleUpdateQueue: queue.slice(0, 15),
};

console.log(JSON.stringify(report, null, 2));
if (staleToolCountHits.length > 0 || !hasLastVerified || issues.length > 0) {
  console.warn('\nNOTE: Review flagged freshness/parity items above.');
}
