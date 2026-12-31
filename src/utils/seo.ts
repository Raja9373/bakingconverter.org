import type { FAQItem, LocaleCode } from '../types/baking';

export const SITE_URL = 'https://www.bakingconverter.org';

export const SUPPORTED_LOCALES: LocaleCode[] = [
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'it',
  'hi',
  'ja',
  'ko',
  'ar',
  'id',
  'tr',
];

const OG_LOCALE_MAP: Record<LocaleCode, string> = {
  en: 'en_US',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_BR',
  it: 'it_IT',
  hi: 'hi_IN',
  ja: 'ja_JP',
  ko: 'ko_KR',
  ar: 'ar_SA',
  id: 'id_ID',
  tr: 'tr_TR',
};

export const CONTENT_LAST_VERIFIED = '2026-12-30';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string; // e.g. "/en/cups-to-grams/all-purpose-flour"
  locale: LocaleCode;
  altPathWithoutLocale: string; // e.g. "/cups-to-grams/all-purpose-flour"
  breadcrumbs: Array<{ name: string; path: string }>;
  faqs?: FAQItem[];
  webAppName?: string;
  pageSchemaType?: 'WebApplication' | 'AboutPage' | 'ContactPage' | 'TechArticle' | 'WebPage';
  dateModified?: string;
  noIndex?: boolean;
}

/** Ensures meta title sits cleanly within 50–62 characters */
export function normalizeSeoTitle(raw: string): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length > 62) {
    clean = clean.slice(0, 61).replace(/\s+\S*$/, '').trim();
  }
  const pads = [
    ' | BakingConverter',
    ' – Free Calculator',
    ' | Baking Guide',
    ' – Grams & Oz',
    ' | Baking',
    ' Chart',
    ' Tool',
  ];
  for (const pad of pads) {
    if (clean.length >= 50) break;
    if (pad.includes('BakingConverter') && clean.includes('BakingConverter')) continue;
    if (clean.length + pad.length <= 62) {
      clean += pad;
    }
  }
  if (clean.length < 50) {
    const extra = ' | Scale Guide';
    if (clean.length + extra.length <= 62) clean += extra;
  }
  return clean;
}

/** Ensures meta description sits cleanly within 140–158 characters */
export function normalizeSeoDescription(raw: string): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length > 158) {
    clean = clean.slice(0, 155).replace(/\s+\S*$/, '').trim() + '...';
  }
  if (clean.length < 140) {
    const add = ' Free, accurate baking kitchen calculator with metric grams, US cups, ounces, and quick reference tables.';
    const combined = `${clean}${add}`;
    clean = combined.slice(0, 157).replace(/\s+\S*$/, '').trim();
    if (!clean.endsWith('.')) clean += '.';
  }
  return clean;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function setHreflangCluster(altPathWithoutLocale: string) {
  // Remove previously injected hreflang tags
  document.head.querySelectorAll('link[data-hreflang="true"]').forEach((n) => n.remove());

  const cleanSuffix = altPathWithoutLocale === '/' ? '' : altPathWithoutLocale;
  const fragment = document.createDocumentFragment();

  for (const loc of SUPPORTED_LOCALES) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', loc);
    link.setAttribute('href', `${SITE_URL}/${loc}${cleanSuffix}`);
    link.setAttribute('data-hreflang', 'true');
    fragment.appendChild(link);
  }

  // x-default always points to /en/
  const xDefault = document.createElement('link');
  xDefault.setAttribute('rel', 'alternate');
  xDefault.setAttribute('hreflang', 'x-default');
  xDefault.setAttribute('href', `${SITE_URL}/en${cleanSuffix}`);
  xDefault.setAttribute('data-hreflang', 'true');
  fragment.appendChild(xDefault);

  document.head.appendChild(fragment);
}

function setJsonLd(schemas: object[]) {
  document.head.querySelectorAll('script[data-seo-jsonld="true"]').forEach((n) => n.remove());
  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-jsonld', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

function setOgLocaleAlternates(currentLocale: LocaleCode) {
  document.head.querySelectorAll('meta[data-og-locale-alt="true"]').forEach((n) => n.remove());
  const fragment = document.createDocumentFragment();
  for (const loc of SUPPORTED_LOCALES) {
    if (loc === currentLocale) continue;
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:locale:alternate');
    meta.setAttribute('content', OG_LOCALE_MAP[loc]);
    meta.setAttribute('data-og-locale-alt', 'true');
    fragment.appendChild(meta);
  }
  document.head.appendChild(fragment);
}

export function applySeoMeta(config: SeoConfig) {
  const title = normalizeSeoTitle(config.title);
  const description = normalizeSeoDescription(config.description);
  const canonicalUrl = `${SITE_URL}${config.canonicalPath === '/' ? '/' : config.canonicalPath}`;
  const ogImageUrl = `${SITE_URL}/og-image.jpg?v=2`;
  const orgLogoUrl = `${SITE_URL}/android-chrome-512x512.png`;
  const ogImageAlt = 'BakingConverter — Cups to Grams quick reference chart and baking calculators';
  const dateModified = config.dateModified || CONTENT_LAST_VERIFIED;

  document.title = title;
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'robots', config.noIndex ? 'noindex, follow' : 'index, follow');
  setCanonical(canonicalUrl);

  setMetaTag('property', 'og:type', config.pageSchemaType === 'TechArticle' ? 'article' : 'website');
  setMetaTag('property', 'og:site_name', 'BakingConverter');
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:locale', OG_LOCALE_MAP[config.locale]);
  setOgLocaleAlternates(config.locale);

  setMetaTag('property', 'og:image', ogImageUrl);
  setMetaTag('property', 'og:image:secure_url', ogImageUrl);
  setMetaTag('property', 'og:image:type', 'image/jpeg');
  setMetaTag('property', 'og:image:width', '1200');
  setMetaTag('property', 'og:image:height', '630');
  setMetaTag('property', 'og:image:alt', ogImageAlt);

  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', ogImageUrl);
  setMetaTag('name', 'twitter:image:alt', ogImageAlt);

  if (config.noIndex) {
    document.head.querySelectorAll('link[data-hreflang="true"]').forEach((n) => n.remove());
    setJsonLd([]);
    return;
  }

  setHreflangCluster(config.altPathWithoutLocale);

  const orgId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;
  const pageType = config.pageSchemaType || 'WebApplication';

  const schemas: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': orgId,
      name: 'BakingConverter',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: orgLogoUrl,
        width: 512,
        height: 512,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'editorial corrections',
        email: 'hello@bakingconverter.org',
        availableLanguage: SUPPORTED_LOCALES,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'BakingConverter',
      url: SITE_URL,
      inLanguage: config.locale,
      publisher: { '@id': orgId },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/${config.locale}/cups-to-grams?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: config.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: `${SITE_URL}${b.path}`,
      })),
    },
  ];

  if (pageType === 'WebApplication') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: config.webAppName || 'BakingConverter',
      url: canonicalUrl,
      inLanguage: config.locale,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      isAccessibleForFree: true,
      dateModified,
      description,
      publisher: { '@id': orgId },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    });
  } else if (pageType === 'TechArticle') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: title,
      url: canonicalUrl,
      inLanguage: config.locale,
      dateModified,
      description,
      author: { '@id': orgId },
      publisher: { '@id': orgId },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    });
  } else {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': pageType,
      name: title,
      url: canonicalUrl,
      inLanguage: config.locale,
      dateModified,
      description,
      isPartOf: { '@id': websiteId },
      about: { '@id': orgId },
    });
  }

  if (config.faqs && config.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  setJsonLd(schemas);
}
