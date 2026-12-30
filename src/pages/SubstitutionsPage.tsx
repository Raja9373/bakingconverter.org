import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SUBSTITUTIONS } from '../data';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

const DIET_FILTERS = ['All', 'Vegan', 'Egg-Free', 'Dairy-Free', 'Gluten-Free', 'Sugar-Free'];

export const SUBSTITUTIONS_FAQS: FAQItem[] = [
  {
    question: 'What is the easiest 1:1 substitute for buttermilk in baking?',
    answer:
      'Mix 1 cup (230 g) of whole milk — or soy milk for vegan baking — with 1 tablespoon (15 ml) of fresh lemon juice or white vinegar. Rest 5–10 minutes until lightly curdled so it matches buttermilk’s acidity and activates baking soda.',
  },
  {
    question: 'Which egg substitute works best for chewy cookies vs. fluffy cakes?',
    answer:
      'Flax or chia eggs (1 tbsp meal + 3 tbsp warm water) work best for chewy cookies, muffins, and quick breads. Unsweetened applesauce (60 g per egg) keeps cakes moist, while aquafaba (2 tbsp per white) whips reliably for meringues.',
  },
  {
    question: 'Can you replace butter 1:1 with oil in every baking recipe?',
    answer:
      'No — butter is about 80% fat and 18% water, while oil is 100% fat. When swapping butter for neutral oil in cakes or muffins, use roughly 80% of the butter’s weight (about 3/4 cup + 1 tbsp oil per 1 cup butter).',
  },
];

interface SubstitutionsPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function SubstitutionsPage({ locale, t, onNavigate }: SubstitutionsPageProps) {
  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUBSTITUTIONS.map((entry) => {
      const matchingOptions = entry.options.filter((opt) => {
        if (dietFilter !== 'All' && !opt.tags.includes(dietFilter)) return false;
        if (!q) return true;
        return (
          entry.ingredient.toLowerCase().includes(q) ||
          opt.name.toLowerCase().includes(q) ||
          opt.bestFor.toLowerCase().includes(q) ||
          opt.impactNote.toLowerCase().includes(q)
        );
      });
      if (matchingOptions.length === 0) return null;
      return { ...entry, options: matchingOptions };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [query, dietFilter]);

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: 'Baking Substitutions' },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        Baking Ingredient Substitution Finder
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">
        Search {SUBSTITUTIONS.length} kitchen-tested swaps for eggs, buttermilk, butter, sugar, flour, cream, and leaveners with exact ratios and dietary filters.
      </p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Find accurate 1:1 baking substitutes and conversion ratios for missing or restricted ingredients including eggs, buttermilk, heavy cream, sour cream, baking powder, brown sugar, cake flour, and butter. Filter by Vegan, Egg-Free, Dairy-Free, Gluten-Free, or Sugar-Free, and click any substitute to jump straight to its gram weight chart."
      />

      {/* Search & Dietary Filters */}
      <div className="mb-6 space-y-3 rounded-xl border border-[#E5E0D8] bg-white p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ingredient, swap, or bake (e.g., eggs, buttermilk, cookies)..."
            className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] py-2.5 ps-9 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DIET_FILTERS.map((diet) => (
            <button
              key={diet}
              type="button"
              onClick={() => setDietFilter(diet)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                dietFilter === diet
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
              }`}
            >
              {diet}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-10 text-center text-sm text-slate-500">
          No matching substitutions found. Try clearing your search or switching dietary filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((entry) => (
            <section
              key={entry.id}
              className="rounded-2xl border border-[#E5E0D8] bg-white overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] bg-[#FAF9F6] px-5 py-3.5">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  {entry.ingredient}
                </h2>
                {entry.ingredientSlug && (
                  <a
                    href={buildLocalePath(locale, `/cups-to-grams/${entry.ingredientSlug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(buildLocalePath(locale, `/cups-to-grams/${entry.ingredientSlug}`));
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline whitespace-nowrap"
                  >
                    Weight chart
                    <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </a>
                )}
              </div>

              <div className="divide-y divide-[#F0ECE4]">
                {entry.options.map((opt, idx) => (
                  <div key={idx} className="grid gap-3 p-5 md:grid-cols-12 md:items-start">
                    <div className="md:col-span-4">
                      {opt.slug ? (
                        <a
                          href={buildLocalePath(locale, `/cups-to-grams/${opt.slug}`)}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(buildLocalePath(locale, `/cups-to-grams/${opt.slug}`));
                          }}
                          className="font-semibold text-sm text-amber-700 hover:underline inline-flex items-center gap-1"
                        >
                          {opt.name}
                          <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                        </a>
                      ) : (
                        <p className="font-semibold text-sm text-slate-900">{opt.name}</p>
                      )}
                      <p className="mt-1 text-xs text-slate-500">
                        {opt.tags.join(' · ')}
                      </p>
                    </div>
                    <div className="md:col-span-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Ratio / Formula
                      </p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900">
                        {opt.ratio}
                      </p>
                    </div>
                    <div className="md:col-span-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Best For: {opt.bestFor}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {opt.impactNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <a
        href={buildLocalePath(locale, '/egg-size-converter')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildLocalePath(locale, '/egg-size-converter'));
        }}
        className="no-print group mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Have the Wrong Size Eggs?
          </p>
          <p className="mt-0.5 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Egg Size Converter &amp; Weight Chart
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Swap Small, Medium, Large, Extra Large, and Jumbo eggs by exact whole, white, and yolk weight.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          Convert egg sizes
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </span>
      </a>

      <AdSlot slotId="1001003002" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={SUBSTITUTIONS_FAQS} />
    </div>
  );
}
