import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = 'https://www.bakingconverter.org';

const LOCALES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'hi', 'ja', 'ko', 'ar', 'id', 'tr'];

const ingredientsPath = path.join(ROOT, 'src', 'data', 'ingredients.json');
const ingredients = JSON.parse(fs.readFileSync(ingredientsPath, 'utf8'));

const STATIC_ROUTES = [
  { suffix: '', priority: '1.0', changefreq: 'weekly' },
  { suffix: '/recipe-converter', priority: '0.95', changefreq: 'weekly' },
  { suffix: '/cups-to-grams', priority: '0.9', changefreq: 'weekly' },
  { suffix: '/oven-temp', priority: '0.9', changefreq: 'monthly' },
  { suffix: '/pan-converter', priority: '0.9', changefreq: 'monthly' },
  { suffix: '/bakers-percentage-calculator', priority: '0.9', changefreq: 'monthly' },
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

function generateLocaleSitemap(locale) {
  const allEntries = [
    ...STATIC_ROUTES.map((r) => ({
      suffix: r.suffix,
      priority: r.priority,
      changefreq: r.changefreq,
    })),
    ...ingredients.map((ing) => ({
      suffix: `/cups-to-grams/${ing.slug}`,
      priority: ing.trending ? '0.85' : '0.75',
      changefreq: 'monthly',
    })),
  ];

  const urls = allEntries
    .map((entry) => {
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
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;

  const outPath = path.join(PUBLIC_DIR, `sitemap-${locale}.xml`);
  fs.writeFileSync(outPath, xml, 'utf8');
  return allEntries.length;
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
  `Generated sitemap.xml index + ${LOCALES.length} locale sitemaps (${totalUrls} total URLs, ${ingredients.length} ingredients).`
);
