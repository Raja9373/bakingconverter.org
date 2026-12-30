import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = 'https://www.bakingconverter.org';

const LOCALES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'hi', 'ja', 'ko', 'ar', 'id', 'tr'];

const ingredients = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'ingredients.json'), 'utf8')
);
const config = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'programmaticConfig.json'), 'utf8')
);

const STATIC_ROUTES = [
  { suffix: '', priority: '1.0', changefreq: 'weekly' },
  { suffix: '/recipe-converter', priority: '0.95', changefreq: 'weekly' },
  { suffix: '/cups-to-grams', priority: '0.9', changefreq: 'weekly' },
  { suffix: '/oven-temp', priority: '0.9', changefreq: 'monthly' },
  { suffix: '/pan-converter', priority: '0.9', changefreq: 'monthly' },
  { suffix: '/bakers-percentage-calculator', priority: '0.9', changefreq: 'monthly' },
  { suffix: '/high-altitude-baking-calculator', priority: '0.85', changefreq: 'monthly' },
  { suffix: '/baking-substitutions', priority: '0.9', changefreq: 'monthly' },
  { suffix: '/sourdough-starter-calculator', priority: '0.85', changefreq: 'monthly' },
  { suffix: '/egg-size-converter', priority: '0.85', changefreq: 'monthly' },
  { suffix: '/pan-volume-calculator', priority: '0.85', changefreq: 'monthly' },
  { suffix: '/about', priority: '0.4', changefreq: 'yearly' },
  { suffix: '/methodology', priority: '0.5', changefreq: 'yearly' },
  { suffix: '/contact', priority: '0.4', changefreq: 'yearly' },
  { suffix: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { suffix: '/terms-of-service', priority: '0.3', changefreq: 'yearly' },
];

const lastmod = new Date().toISOString().split('T')[0];

function escapeXml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildAllSuffixes() {
  const entries = [...STATIC_ROUTES];

  // Phase 1 + 2: Ingredient detail pages (216)
  for (const ing of ingredients) {
    entries.push({
      suffix: `/cups-to-grams/${ing.slug}`,
      priority: ing.trending ? '0.85' : '0.75',
      changefreq: 'monthly',
    });
  }

  // Phase 2: Exact volume -> grams (30 * 7 = 210)
  for (const ingSlug of config.topVolumeIngredients) {
    for (const q of config.cupQuantities) {
      entries.push({
        suffix: `/convert/${q.slug}-cup-${ingSlug}-in-grams`,
        priority: '0.8',
        changefreq: 'monthly',
      });
    }
  }

  // Phase 2: Exact reverse grams -> cups (20 * 6 = 120)
  for (const ingSlug of config.topReverseIngredients) {
    for (const g of config.gramQuantities) {
      entries.push({
        suffix: `/convert/${g}-grams-${ingSlug}-in-cups`,
        priority: '0.8',
        changefreq: 'monthly',
      });
    }
  }

  // Phase 2: Oven temp pair pages (14)
  for (const pair of config.ovenPairs) {
    entries.push({
      suffix: `/oven-temp/${pair.slug}`,
      priority: '0.85',
      changefreq: 'monthly',
    });
  }

  // Phase 2: Pan comparison pages (12)
  for (const panComp of config.panComparisons) {
    entries.push({
      suffix: `/pan-converter/${panComp.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
    });
  }

  return entries;
}

function buildHreflangBlock(suffix) {
  const lines = LOCALES.map(
    (loc) =>
      `    <xhtml:link rel="alternate" hreflang="${loc}" href="${escapeXml(`${SITE_URL}/${loc}${suffix}`)}" />`
  );
  lines.push(
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${SITE_URL}/en${suffix}`)}" />`
  );
  return lines.join('\n');
}

const ALL_ENTRIES = buildAllSuffixes();

function generateLocaleSitemap(locale) {
  const urls = ALL_ENTRIES.map((entry) => {
    const locUrl = `${SITE_URL}/${locale}${entry.suffix}`;
    return [
      '  <url>',
      `    <loc>${escapeXml(locUrl)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${entry.changefreq}</changefreq>`,
      `    <priority>${entry.priority}</priority>`,
      buildHreflangBlock(entry.suffix),
      '  </url>',
    ].join('\n');
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;

  fs.writeFileSync(path.join(PUBLIC_DIR, `sitemap-${locale}.xml`), xml, 'utf8');
  return ALL_ENTRIES.length;
}

function generateSitemapIndex() {
  const entries = LOCALES.map(
    (loc) => `  <sitemap>
    <loc>${SITE_URL}/sitemap-${loc}.xml</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>
`;

  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), xml, 'utf8');
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
let totalUrls = 0;
for (const locale of LOCALES) {
  totalUrls += generateLocaleSitemap(locale);
}
generateSitemapIndex();
console.log(
  `Generated sitemap.xml index + ${LOCALES.length} locale sitemaps (${ALL_ENTRIES.length} routes/locale, ${totalUrls} total URLs, ${ingredients.length} ingredients).`
);
