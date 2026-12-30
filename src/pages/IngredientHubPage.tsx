import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { INGREDIENTS } from '../data';
import { buildLocalePath } from '../i18n';
import type { FAQItem, IngredientCategory, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatGrams, formatOunces, GRAMS_PER_OZ } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmbedWidgetToggle } from '../components/EmbedWidgetToggle';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

export const HUB_FAQS: FAQItem[] = [
  {
    question: 'Why do different ingredients weigh so differently per cup?',
    answer:
      'Weight per cup depends on density and air space between particles. Feather-light cocoa powder weighs 85 g per cup, spooned all-purpose flour weighs 120 g, granulated sugar weighs 200 g, butter weighs 227 g, and dense honey weighs 340 g per US cup.',
  },
  {
    question: 'Are US cups different from Metric or UK cups?',
    answer:
      'Yes. A US customary cup holds 236.6 ml, whereas Australian and many modern metric cups hold 250 ml (about 5.7% larger). All base tables on BakingConverter specify US cups and include exact milliliters so you can compare effortlessly.',
  },
  {
    question: 'Can I search using non-US ingredient names?',
    answer:
      'Yes. Type aliases such as maida, atta, besan, plain flour, strong flour, Type 550, icing sugar, caster sugar, cornflour, or desi ghee into the search bar to jump straight to the matching weight conversion guide.',
  },
];

interface IngredientHubPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function IngredientHubPage({ locale, t, onNavigate }: IngredientHubPageProps) {
  const { initialCat, initialQ } = useMemo(() => {
    if (typeof window === 'undefined') return { initialCat: 'all', initialQ: '' };
    const params = new URLSearchParams(window.location.search);
    return {
      initialCat: params.get('category') || 'all',
      initialQ: params.get('q') || '',
    };
  }, []);

  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState<string>(initialCat);

  const categories = Object.keys(t.categories) as IngredientCategory[];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INGREDIENTS.filter((ing) => {
      if (category !== 'all' && ing.category !== category) return false;
      if (!q) return true;
      return (
        ing.name.toLowerCase().includes(q) ||
        ing.slug.toLowerCase().includes(q) ||
        ing.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.cupsToGrams },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {t.ingredientPage.hubTitle}
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">{t.ingredientPage.hubSubtitle}</p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Browse kitchen-tested US cup to gram and ounce weights for 216 global baking ingredients including flours, sugars, butter, desi ghee, oils, dairy, cocoa, nuts, spices, and syrups. Open any ingredient for its live mini-converter, quarter-to-full-cup table, spoon-versus-scoop notes, regional aliases, and ratio-matched substitutes."
      />

      {/* Search & Category Segmented Filters */}
      <div className="mb-6 space-y-3 rounded-xl border border-[#E5E0D8] bg-white p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.ingredientPage.searchPlaceholder}
            className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] py-2.5 ps-9 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              category === 'all'
                ? 'bg-amber-600 text-white'
                : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
            }`}
          >
            {t.common.all} ({INGREDIENTS.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
              }`}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Ingredient Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-10 text-center text-sm text-slate-500">
          {t.home.quickLookupEmpty}
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ing) => (
            <a
              key={ing.slug}
              href={buildLocalePath(locale, `/cups-to-grams/${ing.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildLocalePath(locale, `/cups-to-grams/${ing.slug}`));
              }}
              className="group flex flex-col justify-between rounded-xl border border-[#E5E0D8] bg-white p-4 transition-colors hover:border-amber-500/70"
            >
              <div>
                <p className="text-xs text-slate-500">{t.categories[ing.category]}</p>
                <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
                  {ing.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500 truncate">
                  {ing.aliases.slice(0, 3).join(' · ')}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#F0ECE4] pt-3">
                <span className="font-mono text-xs font-semibold text-slate-800 tabular-nums">
                  1 cup = {formatGrams(ing.gramsPerCup)} ·{' '}
                  {formatOunces(ing.gramsPerCup / GRAMS_PER_OZ)}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-amber-600 rtl:rotate-180" />
              </div>
            </a>
          ))}
        </div>
      )}

      <EmbedWidgetToggle
        locale={locale}
        pathWithoutLocale="/cups-to-grams"
        toolTitle="Cups to Grams Converter"
        height={580}
      />

      <AdSlot slotId="1001001003" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={HUB_FAQS} />
    </div>
  );
}
