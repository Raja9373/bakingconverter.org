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
import { findIngredient, PROGRAMMATIC_CONFIG } from '../data';
import type { LocaleCode, LocaleDictionary } from '../types/baking';
import type { ExactConvertParams } from '../pages/ExactConvertPage';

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
    | 'exact-convert'
    | 'oven-temp'
    | 'oven-temp-pair'
    | 'pan-converter'
    | 'pan-compare'
    | 'bakers-percentage'
    | 'high-altitude'
    | 'substitutions'
    | 'sourdough-starter'
    | 'egg-size'
    | 'pan-volume'
    | 'about'
    | 'contact'
    | 'methodology'
    | 'privacy'
    | 'terms'
    | 'not-found';
  ingredientSlug?: string;
  exactConvert?: ExactConvertParams;
  ovenPairSlug?: string;
  panCompareSlug?: string;
  pathWithoutLocale: string;
  canonicalPath: string;
}

function parseExactConvertSlug(slug: string): ExactConvertParams | null {
  // Volume -> Weight: e.g. "1-2-cup-all-purpose-flour-in-grams"
  const volMatch = slug.match(/^([0-9]+(?:-[0-9]+)?)-cup-(.+)-in-grams$/);
  if (volMatch) {
    const qtySlug = volMatch[1];
    const ingredientSlug = volMatch[2];
    const preset = PROGRAMMATIC_CONFIG.cupQuantities.find((q) => q.slug === qtySlug);
    if (preset) {
      return {
        mode: 'cups-to-grams',
        ingredientSlug,
        qtySlug,
        qtyLabel: preset.label,
        qtyValue: preset.value,
      };
    }
    const parts = qtySlug.split('-');
    const numericVal =
      parts.length === 2 && Number(parts[1]) !== 0
        ? Number(parts[0]) / Number(parts[1])
        : Number(qtySlug);
    if (Number.isFinite(numericVal) && numericVal > 0) {
      return {
        mode: 'cups-to-grams',
        ingredientSlug,
        qtySlug,
        qtyLabel: parts.length === 2 ? `${parts[0]}/${parts[1]}` : qtySlug,
        qtyValue: numericVal,
      };
    }
  }

  // Weight -> Volume: e.g. "100-grams-all-purpose-flour-in-cups"
  const revMatch = slug.match(/^(\d+(?:\.\d+)?)-grams-(.+)-in-cups$/);
  if (revMatch) {
    const grams = Number(revMatch[1]);
    if (Number.isFinite(grams) && grams > 0) {
      return {
        mode: 'grams-to-cups',
        ingredientSlug: revMatch[2],
        qtySlug: revMatch[1],
        qtyLabel: revMatch[1],
        qtyValue: grams,
      };
    }
  }

  return null;
}

export function parsePathname(rawPathname: string): ParsedRoute {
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
      canonicalPath: `/${locale}/recipe-converter`,
    };
  }
  if (first === 'convert' && rest[1]) {
    const parsed = parseExactConvertSlug(rest[1]);
    if (parsed && findIngredient(parsed.ingredientSlug)) {
      return {
        locale,
        hasLocalePrefix,
        page: 'exact-convert',
        exactConvert: parsed,
        pathWithoutLocale,
        canonicalPath,
      };
    }
    return {
      locale,
      hasLocalePrefix,
      page: 'not-found',
      pathWithoutLocale,
      canonicalPath,
    };
  }
  if (first === 'cups-to-grams') {
    if (rest[1]) {
      if (findIngredient(rest[1])) {
        return {
          locale,
          hasLocalePrefix,
          page: 'cups-to-grams-detail',
          ingredientSlug: rest[1],
          pathWithoutLocale,
          canonicalPath,
        };
      }
      return {
        locale,
        hasLocalePrefix,
        page: 'not-found',
        pathWithoutLocale,
        canonicalPath,
      };
    }
    return { locale, hasLocalePrefix, page: 'cups-to-grams-hub', pathWithoutLocale, canonicalPath };
  }
  if (first === 'oven-temp') {
    if (rest[1]) {
      if (PROGRAMMATIC_CONFIG.ovenPairs.some((p) => p.slug === rest[1])) {
        return {
          locale,
          hasLocalePrefix,
          page: 'oven-temp-pair',
          ovenPairSlug: rest[1],
          pathWithoutLocale,
          canonicalPath,
        };
      }
      return {
        locale,
        hasLocalePrefix,
        page: 'not-found',
        pathWithoutLocale,
        canonicalPath,
      };
    }
    return { locale, hasLocalePrefix, page: 'oven-temp', pathWithoutLocale, canonicalPath };
  }
  if (first === 'pan-converter') {
    if (rest[1]) {
      if (PROGRAMMATIC_CONFIG.panComparisons.some((p) => p.slug === rest[1])) {
        return {
          locale,
          hasLocalePrefix,
          page: 'pan-compare',
          panCompareSlug: rest[1],
          pathWithoutLocale,
          canonicalPath,
        };
      }
      return {
        locale,
        hasLocalePrefix,
        page: 'not-found',
        pathWithoutLocale,
        canonicalPath,
      };
    }
    return { locale, hasLocalePrefix, page: 'pan-converter', pathWithoutLocale, canonicalPath };
  }
  if (first === 'bakers-percentage-calculator') {
    return { locale, hasLocalePrefix, page: 'bakers-percentage', pathWithoutLocale, canonicalPath };
  }
  if (first === 'high-altitude-baking-calculator') {
    return { locale, hasLocalePrefix, page: 'high-altitude', pathWithoutLocale, canonicalPath };
  }
  if (first === 'baking-substitutions') {
    return { locale, hasLocalePrefix, page: 'substitutions', pathWithoutLocale, canonicalPath };
  }
  if (first === 'sourdough-starter-calculator') {
    return { locale, hasLocalePrefix, page: 'sourdough-starter', pathWithoutLocale, canonicalPath };
  }
  if (first === 'egg-size-converter') {
    return { locale, hasLocalePrefix, page: 'egg-size', pathWithoutLocale, canonicalPath };
  }
  if (first === 'pan-volume-calculator') {
    return { locale, hasLocalePrefix, page: 'pan-volume', pathWithoutLocale, canonicalPath };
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

  return {
    locale,
    hasLocalePrefix,
    page: 'not-found',
    pathWithoutLocale,
    canonicalPath,
  };
}

export function buildLocalePath(locale: LocaleCode, pathWithoutLocale: string): string {
  const clean = pathWithoutLocale === '/' ? '' : pathWithoutLocale;
  return `/${locale}${clean}`;
}
