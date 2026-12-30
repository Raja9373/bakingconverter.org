/**
 * Post-deploy live smoke test for https://www.bakingconverter.org
 * Zero dependencies (Node.js 18+ built-in fetch).
 * Usage: node scripts/smoke-test-live.mjs
 */

const BASE = 'https://www.bakingconverter.org';
const APEX = 'https://bakingconverter.org/';
const LOCALES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'hi', 'ja', 'ko', 'ar', 'id', 'tr'];

let passed = 0;
let failed = 0;

function ok(msg) {
  passed += 1;
  console.log(`PASS  ${msg}`);
}

function bad(msg) {
  failed += 1;
  console.error(`FAIL  ${msg}`);
}

async function run() {
  console.log(`Running live smoke tests against ${BASE}\n`);

  // 1. Apex -> www redirect check (301/308)
  try {
    const res = await fetch(APEX, { redirect: 'manual' });
    const loc = res.headers.get('location') || '';
    if ((res.status === 301 || res.status === 308) && loc.startsWith('https://www.bakingconverter.org/')) {
      ok(`Apex redirects (${res.status}) -> ${loc}`);
    } else {
      bad(`Apex expected 301/308 to www, got status=${res.status}, location=${loc || '(none)'}`);
    }
  } catch (err) {
    bad(`Apex redirect request failed: ${err.message}`);
  }

  // 2. Root www returns 200 OK text/html with no geo force-redirect
  try {
    const res = await fetch(`${BASE}/`, { redirect: 'manual' });
    const ct = res.headers.get('content-type') || '';
    if (res.status === 200 && ct.includes('text/html')) {
      ok(`Root / returned 200 OK (${ct})`);
    } else {
      bad(`Root / expected 200 text/html, got status=${res.status}, content-type=${ct}`);
    }
  } catch (err) {
    bad(`Root / request failed: ${err.message}`);
  }

  // 3. ads.txt
  try {
    const res = await fetch(`${BASE}/ads.txt`, { redirect: 'manual' });
    const ct = res.headers.get('content-type') || '';
    const text = (await res.text()).trim();
    if (res.status === 200 && ct.includes('text/plain') && text.includes('pub-9048615701580913')) {
      ok(`/ads.txt returned 200 text/plain with pub-9048615701580913`);
    } else {
      bad(`/ads.txt failed: status=${res.status}, ct=${ct}, body="${text.slice(0, 80)}"`);
    }
  } catch (err) {
    bad(`/ads.txt request failed: ${err.message}`);
  }

  // 4. bakingconverter-indexnow.txt
  try {
    const res = await fetch(`${BASE}/bakingconverter-indexnow.txt`, { redirect: 'manual' });
    const ct = res.headers.get('content-type') || '';
    const text = (await res.text()).trim();
    if (res.status === 200 && ct.includes('text/plain') && text === 'bakingconverter-indexnow') {
      ok(`/bakingconverter-indexnow.txt returned 200 text/plain with matching key`);
    } else {
      bad(`/bakingconverter-indexnow.txt failed: status=${res.status}, ct=${ct}, body="${text.slice(0, 80)}"`);
    }
  } catch (err) {
    bad(`/bakingconverter-indexnow.txt request failed: ${err.message}`);
  }

  // 5. sitemap.xml index + all 12 locale sub-sitemaps
  try {
    const res = await fetch(`${BASE}/sitemap.xml`, { redirect: 'manual' });
    const ct = res.headers.get('content-type') || '';
    const xml = await res.text();
    const missing = LOCALES.filter((l) => !xml.includes(`${BASE}/sitemap-${l}.xml`));
    if (res.status === 200 && ct.toLowerCase().includes('xml') && missing.length === 0) {
      ok(`/sitemap.xml returned 200 (${ct}) indexing all 12 locale sub-sitemaps`);
    } else {
      bad(`/sitemap.xml failed: status=${res.status}, ct=${ct}, missing=${missing.join(',') || 'none'}`);
    }
  } catch (err) {
    bad(`/sitemap.xml request failed: ${err.message}`);
  }

  // 6. Key social assets & localized SPA routes
  const routes = [
    { path: '/og-image.png', expectCt: 'image/png' },
    { path: '/pin-chart.png', expectCt: 'image/png' },
    { path: '/en/recipe-converter', expectCt: 'text/html' },
    { path: '/ar/egg-size-converter', expectCt: 'text/html' },
  ];

  for (const r of routes) {
    try {
      const res = await fetch(`${BASE}${r.path}`, { redirect: 'manual' });
      const ct = res.headers.get('content-type') || '';
      if (res.status === 200 && ct.includes(r.expectCt)) {
        ok(`${r.path} returned 200 OK (${ct})`);
      } else {
        bad(`${r.path} expected 200 ${r.expectCt}, got status=${res.status}, ct=${ct}`);
      }
    } catch (err) {
      bad(`${r.path} request failed: ${err.message}`);
    }
  }

  console.log(`\nSmoke test complete: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run();
