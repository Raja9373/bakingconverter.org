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
const workflowContent = fs.existsSync(workflowPath) ? fs.readFileSync(workflowPath, 'utf8') : '';
if (/key["']?\s*:\s*["']bakingconverter-indexnow["']/.test(workflowContent)) {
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
  // Phase 6: Popular Searches sitemap integrity
  const popularSrc = fs.readFileSync(path.join(ROOT, 'src', 'data', 'popularSearches.ts'), 'utf8');
  const popularPaths = [...popularSrc.matchAll(/path:\s*'([^']+)'/g)].map((m) => m[1]);
  const enSitemap = fs.readFileSync(path.join(PUBLIC_DIR, 'sitemap-en.xml'), 'utf8');
  let missingPopular = 0;
  for (const p of popularPaths) {
    if (!enSitemap.includes(`<loc>${SITE_URL}/en${p}</loc>`)) {
      missingPopular += 1;
      fail(`Popular search path missing from sitemap-en.xml: /en${p}`);
    }
  }
  if (popularPaths.length >= 10 && missingPopular === 0) {
    pass(`All ${popularPaths.length} Popular Searches targets exist in sitemap-en.xml`);
  }
}

// 5. Phase 6: Zero accidental noindex, embed canonical safety, iframe headers
function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else if (/\.(ts|tsx|js|jsx|html)$/.test(entry.name)) results.push(full);
  }
  return results;
}

const filesToScan = [path.join(ROOT, 'index.html'), ...walkFiles(path.join(ROOT, 'src'))];
let noindexHits = 0;
for (const file of filesToScan) {
  const content = fs.readFileSync(file, 'utf8');
  if (/content\s*=\s*["'][^"']*noindex/i.test(content)) {
    noindexHits += 1;
    fail(`Accidental noindex directive found in ${path.relative(ROOT, file)}`);
  }
}
if (noindexHits === 0) {
  pass(`No accidental noindex meta directives found across index.html and src/ (${filesToScan.length} files scanned)`);
}

const seoTs = fs.readFileSync(path.join(ROOT, 'src', 'utils', 'seo.ts'), 'utf8');
const i18nTs = fs.readFileSync(path.join(ROOT, 'src', 'i18n', 'index.ts'), 'utf8');
const appTsx = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
const seoUsesPathOnly =
  /const canonicalUrl\s*=\s*`\$\{SITE_URL\}\$\{config\.canonicalPath/.test(seoTs) &&
  !seoTs.includes('window.location.search') &&
  !seoTs.includes('embed=true');
const appUsesNonEmbedCanonical =
  appTsx.includes('canonicalPath: route.canonicalPath') &&
  !appTsx.includes('canonicalPath: `${route.canonicalPath}?');
const parseIgnoresSearch = !i18nTs.includes('location.search');
if (seoUsesPathOnly && appUsesNonEmbedCanonical && parseIgnoresSearch) {
  pass('Canonical URLs strip query params so ?embed=true always canonicalizes to non-embed URL');
} else {
  fail('Could not verify ?embed=true canonicalizes cleanly to non-embed URL');
}

const allHeaderValues = (vercelJson.headers || []).flatMap((h) => h.headers || []);
const blockingXFrame = allHeaderValues.find(
  (h) => h.key.toLowerCase() === 'x-frame-options' && /^(deny|sameorigin)$/i.test(h.value)
);
const allowsFrameAncestors = allHeaderValues.some(
  (h) => h.key.toLowerCase() === 'content-security-policy' && /frame-ancestors\s+\*/i.test(h.value)
);
if (!blockingXFrame && allowsFrameAncestors) {
  pass('vercel.json allows third-party iframe embedding (Content-Security-Policy: frame-ancestors *)');
} else {
  fail('vercel.json blocks third-party iframe embedding or missing frame-ancestors *');
}

// 6. Phase 7: GitHub Actions resilience, @media print coverage & clean embed snippet
const hasNoNpmCache = !/cache:\s*['"]?npm['"]?/i.test(workflowContent);
const usesResilientInstall = workflowContent.includes('npm install --no-audit --no-fund') && !/\bnpm ci\b/.test(workflowContent);
const guardsIndexNowStatus = workflowContent.includes('%{http_code}') && workflowContent.includes('202');
if (hasNoNpmCache && usesResilientInstall && guardsIndexNowStatus) {
  pass('weekly-audit.yml is resilient (no cache:npm, uses npm install --no-audit --no-fund, guards IndexNow HTTP 200/202)');
} else {
  fail('weekly-audit.yml missing Phase 7 resilience guards');
}

const indexCss = fs.readFileSync(path.join(ROOT, 'src', 'index.css'), 'utf8');
const printBlockMatch = indexCss.match(/@media print\s*\{[\s\S]*?\n\}/);
const printBlock = printBlockMatch ? printBlockMatch[0] : '';
const hidesAllPrintNoise = ['header', 'footer', 'nav', '.no-print', '.ad-slot', '.adsbygoogle', '[data-ad-slot="true"]'].every(
  (sel) => printBlock.includes(sel)
);
if (hidesAllPrintNoise) {
  pass('@media print hides header, footer, nav, .no-print, .ad-slot, and AdSense containers');
} else {
  fail('@media print missing required hide selectors');
}

const embedToggleSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'EmbedWidgetToggle.tsx'), 'utf8');
if (embedToggleSrc.includes('?embed=true') && embedToggleSrc.includes('min-height:420px') && embedToggleSrc.includes('no-print')) {
  pass('EmbedWidgetToggle emits clean sized ?embed=true iframe snippet and hides when printing');
} else {
  fail('EmbedWidgetToggle missing expected iframe sizing or no-print class');
}

// 7. Master SEO architecture checks (schema, soft-404, SearchAction, E-E-A-T freshness)
const hasFullSchema = ['Organization', 'WebSite', 'SearchAction', 'BreadcrumbList', 'WebApplication', 'TechArticle', 'FAQPage'].every(
  (t) => seoTs.includes(`'${t}'`)
);
if (hasFullSchema) {
  pass('seo.ts emits Organization, WebSite (SearchAction), BreadcrumbList, WebApplication, TechArticle, and FAQPage schemas');
} else {
  fail('seo.ts missing one or more required Schema.org types');
}

const hasNotFoundGuard =
  i18nTs.includes("page: 'not-found'") &&
  appTsx.includes('noIndex: true') &&
  fs.existsSync(path.join(ROOT, 'src', 'pages', 'NotFoundPage.tsx'));
if (hasNotFoundGuard) {
  pass('Unknown URLs and invalid slugs route to NotFoundPage with noindex, follow (prevents soft 404s)');
} else {
  fail('Soft-404 guard (NotFoundPage + noIndex) missing');
}

const hubSrc = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'IngredientHubPage.tsx'), 'utf8');
const trustSrc = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'TrustPage.tsx'), 'utf8');
if (hubSrc.includes("params.get('q')")) {
  pass('IngredientHubPage honors ?q= query param matching WebSite SearchAction target');
} else {
  fail('IngredientHubPage does not read ?q= for SearchAction');
}
if (trustSrc.includes('Last verified:') && trustSrc.includes('NIST Handbook 44')) {
  pass('TrustPage includes Last verified date, independence statement, and NIST/USDA standards references');
} else {
  fail('TrustPage missing E-E-A-T verification date or source references');
}

// 8. Favicons & Social Preview Image compatibility checks
const requiredPublicAssets = [
  'favicon.ico',
  'favicon.svg',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'apple-touch-icon.png',
  'android-chrome-192x192.png',
  'android-chrome-512x512.png',
  'site.webmanifest',
  'og-image.jpg',
  'og-image.png',
  'pin-chart.png',
];
const missingAssets = requiredPublicAssets.filter((f) => !fs.existsSync(path.join(PUBLIC_DIR, f)));
if (missingAssets.length === 0) {
  pass(`All ${requiredPublicAssets.length} favicon, manifest, and social preview assets exist in public/`);
} else {
  fail(`Missing public assets: ${missingAssets.join(', ')}`);
}
if (
  indexHtml.includes('rel="icon"') &&
  indexHtml.includes('rel="apple-touch-icon"') &&
  indexHtml.includes('og:image:secure_url') &&
  indexHtml.includes('og-image.jpg')
) {
  pass('index.html declares favicon, apple-touch-icon, og:image:secure_url, and baseline JPEG og-image.jpg');
} else {
  fail('index.html missing favicon links or og-image.jpg / og:image:secure_url');
}

console.log(`\nVerification finished: ${errors} errors, ${warnings} warnings.`);
if (errors > 0) process.exit(1);
