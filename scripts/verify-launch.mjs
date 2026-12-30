import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = 'https://www.bakingconverter.org';
const LOCALES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'hi', 'ja', 'ko', 'ar', 'id', 'tr'];

let errors = 0;
let warnings = 0;

function pass(msg) {
  console.log(`PASS  ${msg}`);
}
function fail(msg) {
  errors += 1;
  console.error(`FAIL  ${msg}`);
}
function warn(msg) {
  warnings += 1;
  console.warn(`WARN  ${msg}`);
}

// 1. Static launch files
const adsPath = path.join(PUBLIC_DIR, 'ads.txt');
if (fs.existsSync(adsPath)) {
  const ads = fs.readFileSync(adsPath, 'utf8').trim();
  if (ads === 'google.com, pub-9048615701580913, DIRECT, f08c47fec0942fa0') {
    pass('public/ads.txt verified for pub-9048615701580913');
  } else {
    fail(`public/ads.txt unexpected content: "${ads}"`);
  }
} else {
  fail('public/ads.txt is missing');
}

const robotsPath = path.join(PUBLIC_DIR, 'robots.txt');
if (fs.existsSync(robotsPath) && fs.readFileSync(robotsPath, 'utf8').includes(`${SITE_URL}/sitemap.xml`)) {
  pass('public/robots.txt points to www sitemap.xml');
} else {
  fail('public/robots.txt missing or incorrect sitemap URL');
}

const indexNowPath = path.join(PUBLIC_DIR, 'bakingconverter-indexnow.txt');
if (fs.existsSync(indexNowPath) && fs.readFileSync(indexNowPath, 'utf8').trim() === 'bakingconverter-indexnow') {
  pass('public/bakingconverter-indexnow.txt verified');
} else {
  fail('public/bakingconverter-indexnow.txt missing or key mismatch');
}

const workflowPath = path.join(ROOT, '.github', 'workflows', 'weekly-audit.yml');
if (fs.existsSync(workflowPath) && fs.readFileSync(workflowPath, 'utf8').includes('"key": "bakingconverter-indexnow"')) {
  pass('weekly-audit.yml IndexNow key matches bakingconverter-indexnow.txt');
} else {
  fail('weekly-audit.yml IndexNow key missing or mismatched');
}

const vercelJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const catchAll = (vercelJson.rewrites || []).find((r) => r.destination === '/index.html');
if (catchAll && catchAll.source.includes('ads') && catchAll.source.includes('bakingconverter-indexnow')) {
  pass('vercel.json excludes ads.txt and bakingconverter-indexnow.txt from SPA catch-all');
} else {
  fail('vercel.json SPA catch-all does not exclude ads.txt / bakingconverter-indexnow.txt');
}

const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
if (pkgJson.devDependencies?.esbuild === '^0.28.0') {
  pass('package.json keeps esbuild at ^0.28.0');
} else {
  fail(`package.json esbuild unexpected version: ${pkgJson.devDependencies?.esbuild}`);
}

const robotsContent = fs.readFileSync(robotsPath, 'utf8');
if (!/Disallow:\s*\/(assets|js|css|\*\.js|\*\.css)/i.test(robotsContent)) {
  pass('public/robots.txt allows CSS/JS asset crawling');
} else {
  fail('public/robots.txt blocks CSS/JS assets');
}

// 2. Data integrity checks (ingredients, pans, programmatic config)
const ingredients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'ingredients.json'), 'utf8'));
const pans = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'pans.json'), 'utf8'));
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'programmaticConfig.json'), 'utf8'));

if (ingredients.length >= 150) {
  pass(`ingredients.json has ${ingredients.length} ingredients (>= 150)`);
} else {
  fail(`ingredients.json has only ${ingredients.length} ingredients (< 150)`);
}

const ingSlugs = new Set();
const ingIds = new Set();
let brokenSubLinks = 0;

for (const ing of ingredients) {
  if (!ing.slug || !ing.id || !ing.displayName || !ing.gramsPerCup || ing.gramsPerCup <= 0) {
    fail(`Ingredient missing required fields: ${JSON.stringify(ing.slug || ing.name)}`);
  }
  if (ingSlugs.has(ing.slug) || ingIds.has(ing.id)) {
    fail(`Duplicate ingredient id/slug: ${ing.slug}`);
  }
  ingSlugs.add(ing.slug);
  ingIds.add(ing.id);
}

for (const ing of ingredients) {
  if (!Array.isArray(ing.substitutes) || ing.substitutes.length < 1) {
    warn(`Ingredient ${ing.slug} has fewer than 1 substitute`);
  }
  for (const sub of ing.substitutes || []) {
    if (sub.slug && !ingSlugs.has(sub.slug)) {
      brokenSubLinks += 1;
      fail(`Broken substitute link on ${ing.slug} -> ${sub.slug}`);
    }
  }
}
if (brokenSubLinks === 0) pass('All ingredient substitute internal links resolve cleanly');

// Programmatic config cross-checks
for (const slug of [...config.topVolumeIngredients, ...config.topReverseIngredients]) {
  if (!ingSlugs.has(slug)) {
    fail(`programmaticConfig ingredient slug not found: ${slug}`);
  }
}
const panIds = new Set(pans.map((p) => p.id));
for (const comp of config.panComparisons) {
  if (!panIds.has(comp.fromId) || !panIds.has(comp.toId)) {
    fail(`Broken pan comparison ID in ${comp.slug}: ${comp.fromId} -> ${comp.toId}`);
  }
}
pass(
  `programmaticConfig valid (${config.topVolumeIngredients.length} vol × ${config.cupQuantities.length}, ${config.topReverseIngredients.length} rev × ${config.gramQuantities.length}, ${config.ovenPairs.length} oven pairs, ${config.panComparisons.length} pan swaps)`
);

// Phase 3: Substitutions dataset validation
const substitutions = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'substitutions.json'), 'utf8')
);
if (substitutions.length >= 30) {
  pass(`substitutions.json has ${substitutions.length} entries (>= 30)`);
} else {
  fail(`substitutions.json has only ${substitutions.length} entries (< 30)`);
}
let brokenSubstitutionSlugs = 0;
for (const entry of substitutions) {
  if (!entry.id || !entry.ingredient || !Array.isArray(entry.options) || entry.options.length === 0) {
    fail(`Substitution entry missing required fields: ${JSON.stringify(entry.id)}`);
  }
  if (entry.ingredientSlug && !ingSlugs.has(entry.ingredientSlug)) {
    brokenSubstitutionSlugs += 1;
    fail(`Broken substitution ingredientSlug on ${entry.id} -> ${entry.ingredientSlug}`);
  }
  for (const opt of entry.options || []) {
    if (opt.slug && !ingSlugs.has(opt.slug)) {
      brokenSubstitutionSlugs += 1;
      fail(`Broken substitution option slug on ${entry.id} (${opt.name}) -> ${opt.slug}`);
    }
  }
}
if (brokenSubstitutionSlugs === 0) {
  pass('All substitutions.json ingredient cross-links resolve cleanly');
}

// 3. Title/Meta length rules check against seo.ts & index.html
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const titleMatch = indexHtml.match(/<title>([^<]+)<\/title>/i);
const descMatch = indexHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
const canonicalMatch = indexHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);

const decodeHtml = (s) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
if (titleMatch) {
  const titleLen = decodeHtml(titleMatch[1]).length;
  if (titleLen >= 50 && titleLen <= 62) {
    pass(`index.html <title> length = ${titleLen} chars (50–62)`);
  } else {
    fail(`index.html <title> length = ${titleLen} chars (expected 50–62)`);
  }
} else {
  fail('index.html missing <title>');
}

if (descMatch) {
  const descLen = decodeHtml(descMatch[1]).length;
  if (descLen >= 140 && descLen <= 158) {
    pass(`index.html <meta description> length = ${descLen} chars (140–158)`);
  } else {
    fail(`index.html <meta description> length = ${descLen} chars (expected 140–158)`);
  }
} else {
  fail('index.html missing meta description');
}

if (canonicalMatch && canonicalMatch[1].startsWith(`${SITE_URL}/`)) {
  pass(`index.html canonical uses www origin: ${canonicalMatch[1]}`);
} else {
  fail(`index.html canonical missing or non-www: ${canonicalMatch?.[1]}`);
}

// 4. Sitemap Index & Locale Sitemap validation
const sitemapIndexPath = path.join(PUBLIC_DIR, 'sitemap.xml');
if (!fs.existsSync(sitemapIndexPath)) {
  fail('public/sitemap.xml missing — run node scripts/generate-sitemap.mjs');
} else {
  const idxXml = fs.readFileSync(sitemapIndexPath, 'utf8');
  if (!idxXml.startsWith('<?xml') || !idxXml.includes('<sitemapindex') || !idxXml.includes('</sitemapindex>')) {
    fail('public/sitemap.xml malformed XML root');
  } else {
    pass('public/sitemap.xml index root valid');
  }

  let totalUrls = 0;
  let badUrls = 0;
  for (const loc of LOCALES) {
    const file = path.join(PUBLIC_DIR, `sitemap-${loc}.xml`);
    if (!fs.existsSync(file)) {
      fail(`Missing public/sitemap-${loc}.xml`);
      continue;
    }
    const xml = fs.readFileSync(file, 'utf8');
    if (!xml.includes('<urlset') || !xml.includes('</urlset>')) {
      fail(`Malformed XML in sitemap-${loc}.xml`);
      continue;
    }
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const unique = new Set(locs);
    if (unique.size !== locs.length) {
      fail(`Duplicate URLs detected in sitemap-${loc}.xml`);
    }
    for (const u of locs) {
      if (!u.startsWith(`${SITE_URL}/${loc}`)) {
        badUrls += 1;
      }
    }
    if (!xml.includes(`hreflang="x-default"`)) {
      fail(`Missing x-default hreflang in sitemap-${loc}.xml`);
    }
    totalUrls += locs.length;
  }
  if (badUrls === 0) {
    pass(`All ${LOCALES.length} locale sitemaps validated (${totalUrls} total www canonical URLs)`);
  } else {
    fail(`${badUrls} sitemap URLs did not match expected www locale prefix`);
  }

  const phase3And4Routes = [
    '/high-altitude-baking-calculator',
    '/baking-substitutions',
    '/sourdough-starter-calculator',
    '/egg-size-converter',
    '/pan-volume-calculator',
  ];
  for (const loc of ['en', 'ar']) {
    const xml = fs.readFileSync(path.join(PUBLIC_DIR, `sitemap-${loc}.xml`), 'utf8');
    for (const r of phase3And4Routes) {
      if (xml.includes(`${SITE_URL}/${loc}${r}`)) {
        pass(`sitemap-${loc}.xml includes ${r}`);
      } else {
        fail(`sitemap-${loc}.xml missing Phase 3/4 route ${r}`);
      }
    }
  }
}

console.log(`\nVerification finished: ${errors} errors, ${warnings} warnings.`);
if (errors > 0) process.exit(1);
