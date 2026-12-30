import en from '../data/locales/en.json';
import es from '../data/locales/es.json';
import fr from '../data/locales/fr.json';
import de from '../data/locales/de.json';
import pt from '../data/locales/pt.json';
import it from '../data/locales/it.json';
import hi from '../data/locales/hi.json';
import ja from '../data/locales/ja.json';
import ko from '../data/locales/ko.json';
import ar from '../data/locales/ar.json';
import id from '../data/locales/id.json';
import tr from '../data/locales/tr.json';
import type { LocaleCode, LocaleDictionary } from '../types/baking';

export const LOCALES: Record<LocaleCode, LocaleDictionary> = {
  en: en as LocaleDictionary,
  es: es as LocaleDictionary,
  fr: fr as LocaleDictionary,
  de: de as LocaleDictionary,
  pt: pt as LocaleDictionary,
  it: it as LocaleDictionary,
  hi: hi as LocaleDictionary,
  ja: ja as LocaleDictionary,
  ko: ko as LocaleDictionary,
  ar: ar as LocaleDictionary,
  id: id as LocaleDictionary,
  tr: tr as LocaleDictionary,
};

export const LOCALE_LIST: LocaleDictionary[] = Object.values(LOCALES);

export function isValidLocale(code: string | undefined): code is LocaleCode {
  return Boolean(code && code in LOCALES);
}

export function detectBrowserLocale(): LocaleCode | null {
  if (typeof navigator === 'undefined') return null;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const lang of langs) {
    const base = lang.toLowerCase().split('-')[0];
    if (isValidLocale(base)) return base;
  }
  return null;
}

export interface ParsedRoute {
  locale: LocaleCode;
  hasLocalePrefix: boolean;
  page:
    | 'home'
    | 'recipe-converter'
    | 'cups-to-grams-hub'
    | 'cups-to-grams-detail'
    | 'oven-temp'
    | 'pan-converter'
    | 'bakers-percentage'
    | 'about'
    | 'contact'
    | 'methodology'
    | 'privacy'
    | 'terms';
  ingredientSlug?: string;
  pathWithoutLocale: string; // "/" or "/cups-to-grams/all-purpose-flour"
  canonicalPath: string;
}

export function parsePathname(rawPathname: string): ParsedRoute {
  // Normalize trailing slash (keep "/" as "/")
  const normalized =
    rawPathname.length > 1 && rawPathname.endsWith('/')
      ? rawPathname.slice(0, -1)
      : rawPathname || '/';

  const parts = normalized.split('/').filter(Boolean);
  let locale: LocaleCode = 'en';
  let hasLocalePrefix = false;
  let rest = parts;

  if (parts.length > 0 && isValidLocale(parts[0])) {
    locale = parts[0];
    hasLocalePrefix = true;
    rest = parts.slice(1);
  }

  const pathWithoutLocale = rest.length === 0 ? '/' : `/${rest.join('/')}`;
  const canonicalPath = hasLocalePrefix
    ? `/${locale}${pathWithoutLocale === '/' ? '' : pathWithoutLocale}`
    : pathWithoutLocale === '/'
      ? '/'
      : `/en${pathWithoutLocale}`;

  if (rest.length === 0) {
    return { locale, hasLocalePrefix, page: 'home', pathWithoutLocale: '/', canonicalPath };
  }

  const first = rest[0];
  if (first === 'recipe-converter') {
    return {
      locale,
      hasLocalePrefix,
      page: 'recipe-converter',
      pathWithoutLocale,
      canonicalPath: hasLocalePrefix ? `/${locale}/recipe-converter` : '/recipe-converter',
    };
  }
  if (first === 'cups-to-grams') {
    if (rest[1]) {
      return {
        locale,
        hasLocalePrefix,
        page: 'cups-to-grams-detail',
        ingredientSlug: rest[1],
        pathWithoutLocale,
        canonicalPath,
      };
    }
    return { locale, hasLocalePrefix, page: 'cups-to-grams-hub', pathWithoutLocale, canonicalPath };
  }
  if (first === 'oven-temp') {
    return { locale, hasLocalePrefix, page: 'oven-temp', pathWithoutLocale, canonicalPath };
  }
  if (first === 'pan-converter') {
    return { locale, hasLocalePrefix, page: 'pan-converter', pathWithoutLocale, canonicalPath };
  }
  if (first === 'bakers-percentage-calculator') {
    return { locale, hasLocalePrefix, page: 'bakers-percentage', pathWithoutLocale, canonicalPath };
  }
  if (first === 'about') {
    return { locale, hasLocalePrefix, page: 'about', pathWithoutLocale, canonicalPath };
  }
  if (first === 'contact') {
    return { locale, hasLocalePrefix, page: 'contact', pathWithoutLocale, canonicalPath };
  }
  if (first === 'methodology') {
    return { locale, hasLocalePrefix, page: 'methodology', pathWithoutLocale, canonicalPath };
  }
  if (first === 'privacy-policy' || first === 'privacy') {
    return {
      locale,
      hasLocalePrefix,
      page: 'privacy',
      pathWithoutLocale: '/privacy-policy',
      canonicalPath: `/${locale}/privacy-policy`,
    };
  }
  if (first === 'terms-of-service' || first === 'terms') {
    return {
      locale,
      hasLocalePrefix,
      page: 'terms',
      pathWithoutLocale: '/terms-of-service',
      canonicalPath: `/${locale}/terms-of-service`,
    };
  }

  // Fallback to home
  return { locale, hasLocalePrefix, page: 'home', pathWithoutLocale: '/', canonicalPath: hasLocalePrefix ? `/${locale}` : '/' };
}

export function buildLocalePath(locale: LocaleCode, pathWithoutLocale: string): string {
  const clean = pathWithoutLocale === '/' ? '' : pathWithoutLocale;
  return `/${locale}${clean}`;
}
