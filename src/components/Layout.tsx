import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { buildLocalePath, LOCALES } from '../i18n';
import { POPULAR_SEARCHES } from '../data/popularSearches';
import { SITE_URL } from '../utils/seo';
import type { LocaleCode, LocaleDictionary } from '../types/baking';
import { LanguageSwitcher } from './LanguageSwitcher';

interface LayoutProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  currentPage: string;
  pathWithoutLocale: string;
  suggestionLocale: LocaleCode | null;
  isEmbed?: boolean;
  onDismissSuggestion: () => void;
  onNavigate: (path: string) => void;
  onSelectLocale: (code: LocaleCode) => void;
  children: ReactNode;
}

export function Layout({
  locale,
  t,
  currentPage,
  pathWithoutLocale,
  suggestionLocale,
  isEmbed = false,
  onDismissSuggestion,
  onNavigate,
  onSelectLocale,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navItems = [
    { key: 'recipe-converter', label: t.nav.recipeConverter, href: buildLocalePath(locale, '/recipe-converter') },
    { key: 'cups-to-grams', label: t.nav.cupsToGrams, href: buildLocalePath(locale, '/cups-to-grams') },
    { key: 'oven-temp', label: t.nav.ovenTemp, href: buildLocalePath(locale, '/oven-temp') },
    { key: 'pan-converter', label: t.nav.panConverter, href: buildLocalePath(locale, '/pan-converter') },
    { key: 'bakers-percentage', label: t.nav.bakersPercent, href: buildLocalePath(locale, '/bakers-percentage-calculator') },
  ];

  const moreItems = [
    {
      key: 'high-altitude',
      label: t.nav.highAltitude || 'High-Altitude Calculator',
      href: buildLocalePath(locale, '/high-altitude-baking-calculator'),
    },
    {
      key: 'substitutions',
      label: t.nav.substitutions || 'Baking Substitutions',
      href: buildLocalePath(locale, '/baking-substitutions'),
    },
    {
      key: 'sourdough-starter',
      label: t.nav.sourdough || 'Sourdough Starter',
      href: buildLocalePath(locale, '/sourdough-starter-calculator'),
    },
    {
      key: 'egg-size',
      label: t.nav.eggConverter || 'Egg Size Converter',
      href: buildLocalePath(locale, '/egg-size-converter'),
    },
    {
      key: 'pan-volume',
      label: t.nav.panVolume || 'Pan Volume Calculator',
      href: buildLocalePath(locale, '/pan-volume-calculator'),
    },
  ];

  const allToolItems = [...navItems, ...moreItems];
  const isMoreActive = moreItems.some((item) => currentPage === item.key);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(href);
  };

  const suggestedDict = suggestionLocale ? LOCALES[suggestionLocale] : null;

  if (isEmbed) {
    const cleanSuffix = pathWithoutLocale === '/' ? '' : pathWithoutLocale;
    const fullUrl = `${SITE_URL}/${locale}${cleanSuffix}`;
    return (
      <div className="embed-mode min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
        <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-4">{children}</main>
        <div className="embed-attribution no-print border-t border-[#E5E0D8] bg-white px-4 py-2.5 text-center text-xs text-slate-500">
          Powered by{' '}
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener"
            className="font-semibold text-amber-700 hover:underline"
          >
            BakingConverter.org
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      {/* Non-blocking locale suggestion banner (never forces IP redirect) */}
      {suggestedDict && suggestionLocale && (
        <div className="no-print border-b border-amber-200/70 bg-amber-50/90 px-4 py-2 text-xs text-slate-800">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>
              {t.common.switchSuggestion}{' '}
              <strong className="font-semibold text-slate-900">
                {suggestedDict.nativeName} ({suggestedDict.englishName})
              </strong>
              ?
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectLocale(suggestionLocale)}
                className="font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-900 cursor-pointer whitespace-nowrap"
              >
                {t.common.switchTo}
              </button>
              <button
                type="button"
                onClick={onDismissSuggestion}
                className="text-slate-500 hover:text-slate-800 cursor-pointer whitespace-nowrap"
              >
                {t.common.dismiss}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean 3-zone Top Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-[#E5E0D8] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Single wordmark */}
          <a
            href={buildLocalePath(locale, '/')}
            onClick={(e) => handleLink(e, buildLocalePath(locale, '/'))}
            className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-amber-700 transition-colors"
          >
            {t.brand}
          </a>

          {/* Zone 2: Concise single-line nav links + compact More Tools menu */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600"
          >
            {navItems.map((item) => {
              const active =
                currentPage === item.key ||
                (item.key === 'cups-to-grams' &&
                  (currentPage.startsWith('cups-to-grams') || currentPage === 'exact-convert')) ||
                (item.key === 'oven-temp' && currentPage === 'oven-temp-pair') ||
                (item.key === 'pan-converter' && currentPage === 'pan-compare');
              return (
                <a
                  key={item.key}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'border-amber-600 text-slate-900 font-semibold'
                      : 'border-transparent hover:text-slate-900 hover:border-amber-300'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 cursor-pointer ${
                  isMoreActive
                    ? 'border-amber-600 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-amber-300'
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  className="absolute end-0 mt-2 w-56 rounded-xl border border-[#E5E0D8] bg-white py-1.5 shadow-sm z-50"
                >
                  {moreItems.map((item) => {
                    const active = currentPage === item.key;
                    return (
                      <a
                        key={item.key}
                        role="menuitem"
                        href={item.href}
                        onClick={(e) => handleLink(e, item.href)}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          active
                            ? 'bg-amber-50 text-amber-800 font-semibold'
                            : 'text-slate-700 hover:bg-[#FAF9F6] hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Language Switcher + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher currentLocale={locale} t={t} onSelectLocale={onSelectLocale} />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="lg:hidden rounded-lg border border-[#E5E0D8] bg-white p-2 text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile"
            className="lg:hidden border-t border-[#E5E0D8] bg-white px-4 py-3"
          >
            <ul className="flex flex-col gap-1">
              {allToolItems.map((item) => {
                const active =
                  currentPage === item.key ||
                  (item.key === 'cups-to-grams' &&
                    (currentPage.startsWith('cups-to-grams') || currentPage === 'exact-convert')) ||
                  (item.key === 'oven-temp' && currentPage === 'oven-temp-pair') ||
                  (item.key === 'pan-converter' && currentPage === 'pan-compare');
                return (
                  <li key={item.key}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLink(e, item.href)}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-amber-50 text-amber-800 font-semibold'
                          : 'text-slate-700 hover:bg-[#FAF9F6]'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="no-print mt-16 border-t border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <a
                href={buildLocalePath(locale, '/')}
                onClick={(e) => handleLink(e, buildLocalePath(locale, '/'))}
                className="font-display text-lg font-semibold text-slate-900"
              >
                {t.brand}
              </a>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{t.tagline}</p>
              <p className="mt-2 text-xs text-slate-400">{t.common.footerNote}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                {t.common.popularTools}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                {allToolItems.map((item) => (
                  <li key={item.key}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLink(e, item.href)}
                      className="hover:text-amber-700 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                {t.brand}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <a
                    href={buildLocalePath(locale, '/about')}
                    onClick={(e) => handleLink(e, buildLocalePath(locale, '/about'))}
                    className="hover:text-amber-700 transition-colors"
                  >
                    {t.common.about}
                  </a>
                </li>
                <li>
                  <a
                    href={buildLocalePath(locale, '/methodology')}
                    onClick={(e) => handleLink(e, buildLocalePath(locale, '/methodology'))}
                    className="hover:text-amber-700 transition-colors"
                  >
                    {t.common.methodology}
                  </a>
                </li>
                <li>
                  <a
                    href={buildLocalePath(locale, '/contact')}
                    onClick={(e) => handleLink(e, buildLocalePath(locale, '/contact'))}
                    className="hover:text-amber-700 transition-colors"
                  >
                    {t.common.contact}
                  </a>
                </li>
                <li>
                  <a
                    href={buildLocalePath(locale, '/privacy-policy')}
                    onClick={(e) => handleLink(e, buildLocalePath(locale, '/privacy-policy'))}
                    className="hover:text-amber-700 transition-colors"
                  >
                    {t.common.privacy}
                  </a>
                </li>
                <li>
                  <a
                    href={buildLocalePath(locale, '/terms-of-service')}
                    onClick={(e) => handleLink(e, buildLocalePath(locale, '/terms-of-service'))}
                    className="hover:text-amber-700 transition-colors"
                  >
                    {t.common.terms}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E5E0D8] pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Popular Searches
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
              {POPULAR_SEARCHES.map((item) => {
                const href = buildLocalePath(locale, item.path);
                return (
                  <a
                    key={item.path}
                    href={href}
                    onClick={(e) => handleLink(e, href)}
                    className="hover:text-amber-700 hover:underline transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E0D8] pt-6 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} bakingconverter.org</span>
            <span>US Cup = 236.6 ml · 1 oz = 28.35 g · 12 Locales</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
