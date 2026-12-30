import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Box,
  Calculator,
  ChefHat,
  Egg,
  Flame,
  Mountain,
  Scale,
  Search,
  Square,
  Wheat,
} from 'lucide-react';
import { INGREDIENTS } from '../data';
import { POPULAR_SEARCHES } from '../data/popularSearches';
import { buildLocalePath } from '../i18n';
import type { IngredientCategory, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatGrams } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { FaqSection } from '../components/SeoContentBlock';
import type { FAQItem } from '../types/baking';

export const HOME_FAQS: FAQItem[] = [
  {
    question: 'Why does weighing baking ingredients give better results than cups?',
    answer:
      'Volume measuring cups compress dry goods unpredictably. One cup of all-purpose flour weighs about 120 g when spooned and leveled, 106 g when sifted, and up to 150 g when scooped directly from the bag. Weighing in grams removes that variance every single bake.',
  },
  {
    question: 'Which cup standard does BakingConverter use?',
    answer:
      'All primary conversions use the standard US customary cup of 236.6 ml (16 tablespoons or 48 teaspoons), paired with kitchen-tested densities for spooned, sifted, packed, and scooped methods.',
  },
  {
    question: 'Are recipes pasted into the converter uploaded anywhere?',
    answer:
      'No. BakingConverter runs 100% locally in your browser as a static client-side application. Your pasted recipes, custom ratios, and pan calculations never leave your device.',
  },
];

interface HomePageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function HomePage({ locale, t, onNavigate }: HomePageProps) {
  const [search, setSearch] = useState('');

  const trending = useMemo(
    () => INGREDIENTS.filter((i) => i.trending).slice(0, 10),
    []
  );

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return INGREDIENTS.filter(
      (ing) =>
        ing.name.toLowerCase().includes(q) ||
        ing.slug.toLowerCase().includes(q) ||
        ing.aliases.some((a) => a.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [search]);

  const categories = Object.keys(t.categories) as IngredientCategory[];

  const toolCards = [
    {
      href: buildLocalePath(locale, '/recipe-converter'),
      icon: ChefHat,
      title: t.home.toolCards.recipe.title,
      desc: t.home.toolCards.recipe.desc,
    },
    {
      href: buildLocalePath(locale, '/cups-to-grams'),
      icon: Scale,
      title: t.home.toolCards.cups.title,
      desc: t.home.toolCards.cups.desc,
    },
    {
      href: buildLocalePath(locale, '/oven-temp'),
      icon: Flame,
      title: t.home.toolCards.oven.title,
      desc: t.home.toolCards.oven.desc,
    },
    {
      href: buildLocalePath(locale, '/pan-converter'),
      icon: Square,
      title: t.home.toolCards.pan.title,
      desc: t.home.toolCards.pan.desc,
    },
    {
      href: buildLocalePath(locale, '/bakers-percentage-calculator'),
      icon: Calculator,
      title: t.home.toolCards.bakers.title,
      desc: t.home.toolCards.bakers.desc,
    },
    {
      href: buildLocalePath(locale, '/high-altitude-baking-calculator'),
      icon: Mountain,
      title: t.nav.highAltitude || 'High-Altitude Calculator',
      desc: 'Adjust oven heat, baking powder, sugar, liquid, flour, and bake time for 3,000–10,000+ ft elevation.',
    },
    {
      href: buildLocalePath(locale, '/baking-substitutions'),
      icon: ArrowLeftRight,
      title: t.nav.substitutions || 'Baking Substitutions',
      desc: 'Search 32 kitchen-tested swaps for eggs, buttermilk, butter, sugar, and flour with dietary filters.',
    },
    {
      href: buildLocalePath(locale, '/sourdough-starter-calculator'),
      icon: Wheat,
      title: t.nav.sourdough || 'Sourdough Starter',
      desc: 'Compute exact seed starter, flour, and water grams for 1:1:1 to 1:10:10 feedings and hydration targets.',
    },
    {
      href: buildLocalePath(locale, '/egg-size-converter'),
      icon: Egg,
      title: t.nav.eggConverter || 'Egg Size Converter',
      desc: 'Convert Small to Jumbo eggs with whole, white, and yolk weights plus US, UK, and EU grades.',
    },
    {
      href: buildLocalePath(locale, '/pan-volume-calculator'),
      icon: Box,
      title: t.nav.panVolume || 'Pan Volume Calculator',
      desc: 'Measure loaf, springform, and Bundt tin volume in cups, ml, and quarts with 2/3 fill guidance.',
    },
  ];

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-center py-4 sm:py-8">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-3">
            {t.home.heroEyebrow}
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-slate-900">
            {t.home.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600">
            {t.home.heroSubtitle}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={buildLocalePath(locale, '/recipe-converter')}
              onClick={(e) => handleLink(e, buildLocalePath(locale, '/recipe-converter'))}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-700 whitespace-nowrap"
            >
              <span>{t.home.primaryCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </a>
            <a
              href={buildLocalePath(locale, '/cups-to-grams')}
              onClick={(e) => handleLink(e, buildLocalePath(locale, '/cups-to-grams'))}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-amber-500/70 hover:text-amber-800 whitespace-nowrap"
            >
              {t.home.secondaryCta}
            </a>
          </div>
        </div>

        {/* Instant Quick Lookup Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
            <label
              htmlFor="home-ingredient-search"
              className="block font-display text-lg font-semibold text-slate-900 mb-3"
            >
              {t.nav.cupsToGrams}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="home-ingredient-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.home.quickLookupPlaceholder}
                className="w-full rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] py-3 ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-4 divide-y divide-[#EFECE6]">
              {(search.trim() ? searchResults : trending.slice(0, 5)).map((ing) => (
                <a
                  key={ing.slug}
                  href={buildLocalePath(locale, `/cups-to-grams/${ing.slug}`)}
                  onClick={(e) => handleLink(e, buildLocalePath(locale, `/cups-to-grams/${ing.slug}`))}
                  className="flex items-center justify-between py-2.5 text-sm transition-colors hover:text-amber-700"
                >
                  <span className="font-medium text-slate-800 hover:text-amber-700 truncate pe-3">
                    {ing.name}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-600 tabular-nums shrink-0">
                    1 cup = {formatGrams(ing.gramsPerCup)}
                  </span>
                </a>
              ))}
              {search.trim() && searchResults.length === 0 && (
                <p className="py-4 text-center text-sm text-slate-500">{t.home.quickLookupEmpty}</p>
              )}
            </div>

            <a
              href={buildLocalePath(locale, '/cups-to-grams')}
              onClick={(e) => handleLink(e, buildLocalePath(locale, '/cups-to-grams'))}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              <span>{t.common.viewAllIngredients}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </a>
          </div>
        </div>
      </section>

      {/* Core Tools Grid */}
      <section className="mt-10 border-t border-[#E5E0D8] pt-10">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {t.home.toolsHeading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            {t.home.toolsSubheading}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {toolCards.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.href}
                href={card.href}
                onClick={(e) => handleLink(e, card.href)}
                className="group flex flex-col rounded-xl border border-[#E5E0D8] bg-white p-5 transition-colors hover:border-amber-500/70"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 flex-1">{card.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                  {t.common.convert}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <AdSlot slotId="1001001001" label={t.common.adLabel} className="my-10" />

      {/* Trending Conversions Internal-Link Block */}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              {t.common.trendingTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.common.trendingSubtitle}</p>
          </div>
          <a
            href={buildLocalePath(locale, '/cups-to-grams')}
            onClick={(e) => handleLink(e, buildLocalePath(locale, '/cups-to-grams'))}
            className="text-sm font-semibold text-amber-700 hover:underline whitespace-nowrap"
          >
            {t.common.viewAllIngredients} →
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {trending.map((ing) => (
            <a
              key={ing.slug}
              href={buildLocalePath(locale, `/cups-to-grams/${ing.slug}`)}
              onClick={(e) => handleLink(e, buildLocalePath(locale, `/cups-to-grams/${ing.slug}`))}
              className="flex flex-col justify-between rounded-xl border border-[#E5E0D8] bg-white px-4 py-3.5 transition-colors hover:border-amber-500/70"
            >
              <span className="text-xs text-slate-500">{t.categories[ing.category]}</span>
              <span className="mt-1 font-medium text-sm text-slate-900">{ing.name}</span>
              <span className="mt-2 font-mono text-xs font-semibold text-amber-700 tabular-nums">
                1 cup · {formatGrams(ing.gramsPerCup)}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Popular Searches High-CTR Long-Tail Links */}
      <section className="mt-10 border-t border-[#E5E0D8] pt-10">
        <div className="mb-4">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Popular Searches
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Jump straight to the most searched cup-to-gram, oven heat, and cake pan conversions.
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_SEARCHES.map((item) => {
            const href = buildLocalePath(locale, item.path);
            return (
              <a
                key={item.path}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="flex items-center justify-between rounded-lg border border-[#E5E0D8] bg-white px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-amber-500/70 hover:text-amber-800"
              >
                <span className="truncate pe-2">{item.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-amber-600 shrink-0 rtl:rotate-180" />
              </a>
            );
          })}
        </div>
      </section>

      {/* Editorial Note + Categories */}
      <section className="mt-12 grid gap-8 lg:grid-cols-12 border-t border-[#E5E0D8] pt-10">
        <div className="lg:col-span-5">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            {t.home.whyWeighHeading}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t.home.whyWeighBody}
          </p>
          <a
            href={buildLocalePath(locale, '/methodology')}
            onClick={(e) => handleLink(e, buildLocalePath(locale, '/methodology'))}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline"
          >
            {t.common.methodologyLink}
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </a>
        </div>

        <div className="lg:col-span-7">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            {t.home.browseByCategory}
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {categories.map((cat) => {
              const count = INGREDIENTS.filter((i) => i.category === cat).length;
              return (
                <a
                  key={cat}
                  href={`${buildLocalePath(locale, '/cups-to-grams')}?category=${cat}`}
                  onClick={(e) => handleLink(e, `${buildLocalePath(locale, '/cups-to-grams')}?category=${cat}`)}
                  className="flex items-center justify-between rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-sm hover:border-amber-500/70 transition-colors"
                >
                  <span className="font-medium text-slate-800 truncate pe-2">
                    {t.categories[cat]}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {count}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <FaqSection heading={t.common.faqHeading} faqs={HOME_FAQS} />
    </div>
  );
}
