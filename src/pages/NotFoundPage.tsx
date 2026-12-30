import { ArrowRight } from 'lucide-react';
import { POPULAR_SEARCHES } from '../data/popularSearches';
import { buildLocalePath } from '../i18n';
import type { LocaleCode, LocaleDictionary } from '../types/baking';

interface NotFoundPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ locale, t, onNavigate }: NotFoundPageProps) {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  const quickTools = [
    { label: t.nav.recipeConverter, path: '/recipe-converter' },
    { label: t.nav.cupsToGrams, path: '/cups-to-grams' },
    { label: t.nav.ovenTemp, path: '/oven-temp' },
    { label: t.nav.panConverter, path: '/pan-converter' },
    { label: t.nav.bakersPercent, path: '/bakers-percentage-calculator' },
    { label: t.nav.substitutions || 'Baking Substitutions', path: '/baking-substitutions' },
  ];

  return (
    <section className="mx-auto max-w-3xl py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-700">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        We couldn&apos;t find that baking conversion page.
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600">
        The URL may have moved or contains a typo. Jump straight back into any free baking
        calculator or popular conversion below.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={buildLocalePath(locale, '/')}
          onClick={(e) => handleLink(e, buildLocalePath(locale, '/'))}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
        >
          <span>{t.common.home}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </a>
        <a
          href={buildLocalePath(locale, '/cups-to-grams')}
          onClick={(e) => handleLink(e, buildLocalePath(locale, '/cups-to-grams'))}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-amber-500 transition-colors"
        >
          {t.nav.cupsToGrams}
        </a>
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {quickTools.map((tool) => {
          const href = buildLocalePath(locale, tool.path);
          return (
            <a
              key={tool.path}
              href={href}
              onClick={(e) => handleLink(e, href)}
              className="flex items-center justify-between rounded-xl border border-[#E5E0D8] bg-white px-4 py-3 text-sm font-medium text-slate-800 hover:border-amber-500/70 transition-colors"
            >
              <span>{tool.label}</span>
              <ArrowRight className="h-3.5 w-3.5 text-amber-600 rtl:rotate-180" />
            </a>
          );
        })}
      </div>

      <div className="mt-8 border-t border-[#E5E0D8] pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Popular Searches
        </h2>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-amber-800">
          {POPULAR_SEARCHES.slice(0, 8).map((item) => {
            const href = buildLocalePath(locale, item.path);
            return (
              <a
                key={item.path}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="hover:underline"
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
