import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react';
import { INGREDIENTS, PROGRAMMATIC_CONFIG } from '../data';
import { buildLocalePath } from '../i18n';
import type { FAQItem, Ingredient, LocaleCode, LocaleDictionary } from '../types/baking';
import {
  convertIngredientMeasure,
  formatFraction,
  formatGrams,
  formatNumber,
  formatOunces,
  type MeasureUnit,
  US_CUP_ML,
} from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmbedWidgetToggle } from '../components/EmbedWidgetToggle';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

const TABLE_FRACTIONS: Array<{ label: string; cups: number }> = [
  { label: '1/4 cup', cups: 0.25 },
  { label: '1/3 cup', cups: 1 / 3 },
  { label: '1/2 cup', cups: 0.5 },
  { label: '2/3 cup', cups: 2 / 3 },
  { label: '3/4 cup', cups: 0.75 },
  { label: '1 cup', cups: 1 },
  { label: '1 1/2 cups', cups: 1.5 },
  { label: '2 cups', cups: 2 },
];

export function buildIngredientFaqs(ing: Ingredient): FAQItem[] {
  const half = Math.round(ing.gramsPerCup * 0.5);
  const oz = (ing.gramsPerCup / 28.3495).toFixed(2);
  return [
    {
      question: `How many grams is 1 cup of ${ing.name.toLowerCase()}?`,
      answer: `One standard US cup (236.6 ml) of ${ing.name.toLowerCase()} weighs ${ing.gramsPerCup} grams (about ${oz} oz) using the ${ing.standardMethod.toLowerCase()} method. Half a cup equals approximately ${half} grams.`,
    },
    {
      question: `How does scooping versus sifting affect ${ing.name.toLowerCase()}?`,
      answer: ing.scoopVsSiftNote,
    },
    {
      question: `What is the best substitute for ${ing.name.toLowerCase()} in baking?`,
      answer: ing.substitutes.length
        ? `Top substitutes include ${ing.substitutes.map((s) => `${s.name} (${s.ratio})`).join(', ')}. ${ing.substitutes[0].note}`
        : `Always weigh replacements in grams to maintain proper hydration and texture in your recipe.`,
    },
  ];
}

interface IngredientDetailPageProps {
  slug: string;
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function IngredientDetailPage({ slug, locale, t, onNavigate }: IngredientDetailPageProps) {
  const ingredient = useMemo(
    () => INGREDIENTS.find((i) => i.slug === slug) || INGREDIENTS[0],
    [slug]
  );

  const modifierKeys = useMemo(() => Object.keys(ingredient.modifiers), [ingredient]);
  const [amount, setAmount] = useState<string>('1');
  const [unit, setUnit] = useState<MeasureUnit>('cup');
  const [modifier, setModifier] = useState<string>('standard');
  const [copied, setCopied] = useState(false);

  const activeModifier = modifierKeys.includes(modifier) ? modifier : 'standard';

  const result = useMemo(() => {
    const num = Number.parseFloat(amount);
    return convertIngredientMeasure(Number.isFinite(num) ? num : 0, unit, ingredient, activeModifier);
  }, [amount, unit, ingredient, activeModifier]);

  const effectiveGramsPerCup = useMemo(
    () => ingredient.gramsPerCup * (ingredient.modifiers[activeModifier] ?? 1),
    [ingredient, activeModifier]
  );

  const related = useMemo(
    () =>
      INGREDIENTS.filter(
        (i) => i.category === ingredient.category && i.slug !== ingredient.slug
      ).slice(0, 6),
    [ingredient]
  );

  const faqs = useMemo(() => buildIngredientFaqs(ingredient), [ingredient]);

  const quickAnswer = `1 standard US cup (236.6 ml) of ${ingredient.name.toLowerCase()} weighs ${ingredient.gramsPerCup} grams (${(ingredient.gramsPerCup / 28.3495).toFixed(2)} oz) using the ${ingredient.standardMethod.toLowerCase()} method. Two tablespoons equal ${formatGrams(ingredient.gramsPerCup / 8)}, and 1/2 cup weighs ${formatGrams(ingredient.gramsPerCup * 0.5)}. Select any measuring method below to adjust for sifting or packing.`;

  const handleCopy = async () => {
    const text = `${amount || 0} ${unit} ${ingredient.name} (${t.modifiers[activeModifier] || activeModifier}) = ${formatGrams(result.grams)} (${formatOunces(result.ounces)})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.cupsToGrams, href: buildLocalePath(locale, '/cups-to-grams') },
          { name: ingredient.name },
        ]}
      />

      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span>{t.categories[ingredient.category]}</span>
        <span aria-hidden="true">·</span>
        <span>
          {t.ingredientPage.standardMethodLabel}: {ingredient.standardMethod}
        </span>
      </div>

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {ingredient.name}: Cups to Grams
      </h1>

      <QuickAnswerBox label={t.common.quickAnswer} text={quickAnswer} />

      {/* Mini Converter Card */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {t.ingredientPage.converterHeading}
          </h2>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-amber-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t.common.copied : t.common.copy}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ing-amount" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.ingredientPage.amountLabel}
            </label>
            <input
              id="ing-amount"
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-base font-semibold text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ing-unit" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.ingredientPage.unitLabel}
            </label>
            <select
              id="ing-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as MeasureUnit)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              <option value="cup">{t.common.cups} (US)</option>
              <option value="tbsp">{t.common.tablespoons} (tbsp)</option>
              <option value="tsp">{t.common.teaspoons} (tsp)</option>
              <option value="ml">{t.common.milliliters} (ml)</option>
              <option value="g">{t.common.grams} (g)</option>
              <option value="oz">{t.common.ounces} (oz)</option>
              <option value="lb">{t.common.pounds} (lb)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ing-method" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.ingredientPage.methodLabel}
            </label>
            <select
              id="ing-method"
              value={activeModifier}
              onChange={(e) => setModifier(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              {modifierKeys.map((key) => (
                <option key={key} value={key}>
                  {t.modifiers[key] || key} (×{ingredient.modifiers[key].toFixed(2)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Output Strip */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 border-t border-[#F0ECE4] pt-5">
          <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 px-4 py-3">
            <p className="text-xs text-amber-800">{t.common.grams}</p>
            <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatGrams(result.grams)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#EFECE6] px-4 py-3">
            <p className="text-xs text-slate-500">{t.common.ounces}</p>
            <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatOunces(result.ounces)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#EFECE6] px-4 py-3">
            <p className="text-xs text-slate-500">{t.common.cups}</p>
            <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatNumber(result.cups, 2)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#EFECE6] px-4 py-3">
            <p className="text-xs text-slate-500">{t.common.tablespoons}</p>
            <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatNumber(result.tbsp, 1)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#EFECE6] px-4 py-3">
            <p className="text-xs text-slate-500">{t.common.milliliters}</p>
            <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatNumber(result.ml, 0)} ml
            </p>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
          <div className="border-b border-[#E5E0D8] px-5 py-4">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t.ingredientPage.tableHeading}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{t.ingredientPage.tableSubtitle}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5E0D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 ps-5 pe-3 text-start">{t.ingredientPage.colVolume}</th>
                  <th className="py-2.5 px-3 text-end">{t.ingredientPage.colGrams}</th>
                  <th className="py-2.5 px-3 text-end">{t.ingredientPage.colOunces}</th>
                  <th className="py-2.5 ps-3 pe-5 text-end">{t.ingredientPage.colMl}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE4]">
                {TABLE_FRACTIONS.map((row) => {
                  const g = row.cups * effectiveGramsPerCup;
                  const oz = g / 28.3495;
                  const ml = row.cups * US_CUP_ML;
                  return (
                    <tr key={row.label} className="hover:bg-amber-50/35">
                      <td className="py-3 ps-5 pe-3 font-medium text-slate-900">{row.label}</td>
                      <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                        {formatGrams(g)}
                      </td>
                      <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                        {formatOunces(oz)}
                      </td>
                      <td className="py-3 ps-3 pe-5 text-end font-mono text-slate-500 tabular-nums">
                        {formatNumber(ml, 0)} ml
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Technique Notes & Substitutes */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 mb-2">
              {t.ingredientPage.techniqueHeading}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{ingredient.scoopVsSiftNote}</p>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">{ingredient.densityNotes}</p>
            {ingredient.aliases.length > 0 && (
              <p className="mt-4 border-t border-[#F0ECE4] pt-3 text-xs text-slate-500">
                <strong className="font-semibold text-slate-700">
                  {t.ingredientPage.aliasesLabel}:
                </strong>{' '}
                {ingredient.aliases.join(', ')}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
              {t.ingredientPage.substitutesHeading}
            </h2>
            <div className="space-y-3 divide-y divide-[#F0ECE4]">
              {ingredient.substitutes.map((sub, idx) => (
                <div key={idx} className={idx > 0 ? 'pt-3' : ''}>
                  <div className="flex items-center justify-between gap-2">
                    {sub.slug ? (
                      <a
                        href={buildLocalePath(locale, `/cups-to-grams/${sub.slug}`)}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(buildLocalePath(locale, `/cups-to-grams/${sub.slug}`));
                        }}
                        className="text-sm font-semibold text-amber-700 hover:underline"
                      >
                        {sub.name}
                      </a>
                    ) : (
                      <span className="text-sm font-semibold text-slate-900">{sub.name}</span>
                    )}
                    <span className="font-mono text-xs text-slate-600">{sub.ratio}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{sub.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Common Measurements Quick-Link Grid */}
      <section className="no-print mt-8 rounded-xl border border-[#E5E0D8] bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
          Common Measurements
        </h2>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
          {PROGRAMMATIC_CONFIG.cupQuantities.map((q) => {
            const href = buildLocalePath(locale, `/convert/${q.slug}-cup-${ingredient.slug}-in-grams`);
            return (
              <a
                key={`cup-${q.slug}`}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 text-center text-xs transition-colors hover:border-amber-500 hover:bg-amber-50/50"
              >
                <div className="font-mono font-semibold text-slate-900 tabular-nums">
                  {q.label} {q.value === 1 ? 'cup' : 'cups'}
                </div>
                <div className="font-mono text-[11px] text-amber-800 tabular-nums mt-0.5">
                  {formatGrams(q.value * ingredient.gramsPerCup)}
                </div>
              </a>
            );
          })}
          {[50, 100, 150, 200, 250, 500].map((g) => {
            const href = buildLocalePath(locale, `/convert/${g}-grams-${ingredient.slug}-in-cups`);
            return (
              <a
                key={`g-${g}`}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 text-center text-xs transition-colors hover:border-amber-500 hover:bg-amber-50/50"
              >
                <div className="font-mono font-semibold text-slate-900 tabular-nums">{g} g</div>
                <div className="font-mono text-[11px] text-slate-600 tabular-nums mt-0.5">
                  {formatFraction(g / ingredient.gramsPerCup)} cup
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <AdSlot slotId="1001001004" label={t.common.adLabel} className="my-10" />

      {/* Related Ingredients */}
      {related.length > 0 && (
        <section className="no-print">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-slate-900">
              {t.ingredientPage.relatedHeading}
            </h2>
            <a
              href={buildLocalePath(locale, '/cups-to-grams')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildLocalePath(locale, '/cups-to-grams'));
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              {t.common.backToHub}
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <a
                key={rel.slug}
                href={buildLocalePath(locale, `/cups-to-grams/${rel.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildLocalePath(locale, `/cups-to-grams/${rel.slug}`));
                }}
                className="flex items-center justify-between rounded-xl border border-[#E5E0D8] bg-white px-4 py-3 hover:border-amber-500/70 transition-colors"
              >
                <span className="text-sm font-medium text-slate-900">{rel.name}</span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-600 tabular-nums">
                  {formatGrams(rel.gramsPerCup)}
                  <ArrowRight className="h-3.5 w-3.5 text-amber-600 rtl:rotate-180" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Contextual Related Baking Tools */}
      <section className="no-print embed-hide mt-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            href: buildLocalePath(locale, '/recipe-converter'),
            title: t.nav.recipeConverter,
            desc: 'Paste a full recipe to convert every ingredient to grams at once.',
          },
          {
            href: buildLocalePath(locale, '/baking-substitutions'),
            title: t.nav.substitutions || 'Baking Substitutions',
            desc: 'Browse 32 tested swaps for eggs, butter, dairy, sugar, and flour.',
          },
          {
            href: buildLocalePath(locale, '/bakers-percentage-calculator'),
            title: t.nav.bakersPercent,
            desc: 'Scale bread hydration and sourdough dough anchored to 100% flour.',
          },
        ].map((tool) => (
          <a
            key={tool.href}
            href={tool.href}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(tool.href);
            }}
            className="group rounded-xl border border-[#E5E0D8] bg-white p-4 transition-colors hover:border-amber-500/70"
          >
            <p className="font-display text-sm font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
              {tool.title}
            </p>
            <p className="mt-1 text-xs text-slate-600">{tool.desc}</p>
          </a>
        ))}
      </section>

      <EmbedWidgetToggle
        locale={locale}
        pathWithoutLocale={`/cups-to-grams/${ingredient.slug}`}
        toolTitle={`${ingredient.name} Cups to Grams`}
        height={560}
      />

      <FaqSection heading={t.common.faqHeading} faqs={faqs} />
    </div>
  );
}
