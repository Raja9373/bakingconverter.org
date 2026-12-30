import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react';
import { findIngredient, INGREDIENTS, PROGRAMMATIC_CONFIG } from '../data';
import { buildLocalePath } from '../i18n';
import type { FAQItem, Ingredient, LocaleCode, LocaleDictionary } from '../types/baking';
import {
  convertIngredientMeasure,
  formatFraction,
  formatGrams,
  formatNumber,
  formatOunces,
} from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

export interface ExactConvertParams {
  mode: 'cups-to-grams' | 'grams-to-cups';
  ingredientSlug: string;
  qtySlug: string; // e.g. "1-2" or "100"
  qtyLabel: string; // e.g. "1/2" or "100"
  qtyValue: number; // e.g. 0.5 or 100
}

export function buildExactConvertFaqs(
  ing: Ingredient,
  params: ExactConvertParams
): FAQItem[] {
  if (params.mode === 'cups-to-grams') {
    const baseG = params.qtyValue * ing.gramsPerCup;
    const baseOz = baseG / 28.3495;
    const siftedMult = ing.modifiers.sifted;
    const siftedLine = siftedMult
      ? ` Sifted, it weighs about ${formatGrams(baseG * siftedMult)}.`
      : '';
    return [
      {
        question: `How many grams is ${params.qtyLabel} ${params.qtyValue === 1 ? 'cup' : 'cups'} of ${ing.name.toLowerCase()}?`,
        answer: `${params.qtyLabel} standard US ${params.qtyValue === 1 ? 'cup' : 'cups'} of ${ing.name.toLowerCase()} equals ${formatGrams(baseG)} (approximately ${formatOunces(baseOz)}) using the ${ing.standardMethod.toLowerCase()} method.${siftedLine}`,
      },
      {
        question: `Does measuring method change the weight of ${ing.name.toLowerCase()}?`,
        answer: ing.scoopVsSiftNote,
      },
      {
        question: `What can I substitute for ${params.qtyLabel} ${params.qtyValue === 1 ? 'cup' : 'cups'} of ${ing.name.toLowerCase()}?`,
        answer: ing.substitutes.length
          ? `Recommended substitutes include ${ing.substitutes.map((s) => `${s.name} (${s.ratio})`).join(', ')}. ${ing.substitutes[0].note}`
          : `Weigh substitutes in grams to keep hydration and structure balanced.`,
      },
    ];
  }

  const cups = params.qtyValue / ing.gramsPerCup;
  const tbsp = cups * 16;
  const oz = params.qtyValue / 28.3495;
  return [
    {
      question: `How many cups is ${params.qtyLabel} grams of ${ing.name.toLowerCase()}?`,
      answer: `${params.qtyLabel} grams of ${ing.name.toLowerCase()} equals approximately ${formatFraction(cups)} US cup (${formatNumber(cups, 2)} cups, or ${formatNumber(tbsp, 1)} tablespoons) based on ${ing.gramsPerCup} g per cup (${ing.standardMethod.toLowerCase()}).`,
    },
    {
      question: `How many ounces is ${params.qtyLabel} grams of ${ing.name.toLowerCase()}?`,
      answer: `${params.qtyLabel} grams converts directly to ${formatOunces(oz)} (using 1 oz = 28.35 g). Weight-to-weight conversions stay exact regardless of whether the ingredient is sifted or packed.`,
    },
    {
      question: `Why do ${params.qtyLabel} g of different ingredients fill different cup amounts?`,
      answer: `Each baking ingredient has a distinct density. ${ing.name} weighs ${ing.gramsPerCup} g per US cup, whereas denser liquids like honey weigh 340 g/cup and airy cocoa weighs only 85 g/cup.`,
    },
  ];
}

export function buildExactConvertQuickAnswer(
  ing: Ingredient,
  params: ExactConvertParams
): string {
  if (params.mode === 'cups-to-grams') {
    const g = params.qtyValue * ing.gramsPerCup;
    const oz = g / 28.3495;
    const ml = params.qtyValue * 236.588;
    const cupWord = params.qtyValue === 1 ? 'cup' : 'cups';
    return `${params.qtyLabel} US ${cupWord} of ${ing.name.toLowerCase()} weighs ${formatGrams(g)} (${formatOunces(oz)}), equal to ${formatNumber(ml, 0)} ml. This measurement uses the standard ${ing.standardMethod.toLowerCase()} density of ${ing.gramsPerCup} g per cup. Adjust the measuring method below to convert sifted, scooped, or packed ${ing.name.toLowerCase()} precisely.`;
  }
  const cups = params.qtyValue / ing.gramsPerCup;
  const tbsp = cups * 16;
  const oz = params.qtyValue / 28.3495;
  return `${params.qtyLabel} grams of ${ing.name.toLowerCase()} is equal to approximately ${formatFraction(cups)} US cup (${formatNumber(cups, 2)} cups, or ${formatNumber(tbsp, 1)} tablespoons), and weighs ${formatOunces(oz)}. Calculated using the standard ${ing.standardMethod.toLowerCase()} density of ${ing.gramsPerCup} g per US cup (236.6 ml).`;
}

interface ExactConvertPageProps {
  params: ExactConvertParams;
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function ExactConvertPage({ params, locale, t, onNavigate }: ExactConvertPageProps) {
  const ingredient = useMemo(
    () => findIngredient(params.ingredientSlug) || INGREDIENTS[0],
    [params.ingredientSlug]
  );

  const modifierKeys = useMemo(() => Object.keys(ingredient.modifiers), [ingredient]);
  const [amount, setAmount] = useState<string>(String(params.mode === 'cups-to-grams' ? Number(params.qtyValue.toFixed(4)) : params.qtyValue));
  useEffect(() => {
    setAmount(String(params.mode === 'cups-to-grams' ? Number(params.qtyValue.toFixed(4)) : params.qtyValue));
  }, [params.mode, params.qtyValue, params.ingredientSlug]);
  const [modifier, setModifier] = useState<string>('standard');
  const [copied, setCopied] = useState<boolean>(false);

  const activeMod = modifierKeys.includes(modifier) ? modifier : 'standard';

  const result = useMemo(() => {
    const val = Number.parseFloat(amount);
    return convertIngredientMeasure(
      Number.isFinite(val) ? val : 0,
      params.mode === 'cups-to-grams' ? 'cup' : 'g',
      ingredient,
      activeMod
    );
  }, [amount, params.mode, ingredient, activeMod]);

  const faqs = useMemo(() => buildExactConvertFaqs(ingredient, params), [ingredient, params]);
  const quickAnswer = useMemo(() => buildExactConvertQuickAnswer(ingredient, params), [ingredient, params]);

  const cupWord = params.qtyValue === 1 ? 'Cup' : 'Cups';
  const heading =
    params.mode === 'cups-to-grams'
      ? `${params.qtyLabel} ${cupWord} of ${ingredient.name} in Grams`
      : `${params.qtyLabel} Grams of ${ingredient.name} in Cups`;

  const handleCopy = async () => {
    const text =
      params.mode === 'cups-to-grams'
        ? `${amount} cups ${ingredient.name} (${t.modifiers[activeMod] || activeMod}) = ${formatGrams(result.grams)} (${formatOunces(result.ounces)})`
        : `${amount} g ${ingredient.name} = ${formatFraction(result.cups)} cup (${formatNumber(result.cups, 2)} cups / ${formatNumber(result.tbsp, 1)} tbsp)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const hasVolumeLinks = PROGRAMMATIC_CONFIG.topVolumeIngredients.includes(ingredient.slug);
  const hasReverseLinks = PROGRAMMATIC_CONFIG.topReverseIngredients.includes(ingredient.slug);

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.cupsToGrams, href: buildLocalePath(locale, '/cups-to-grams') },
          {
            name: ingredient.name,
            href: buildLocalePath(locale, `/cups-to-grams/${ingredient.slug}`),
          },
          {
            name:
              params.mode === 'cups-to-grams'
                ? `${params.qtyLabel} ${cupWord.toLowerCase()}`
                : `${params.qtyLabel} g`,
          },
        ]}
      />

      <p className="mb-2 text-xs text-slate-500">
        {t.categories[ingredient.category]} · {ingredient.gramsPerCup} g / US cup ·{' '}
        {ingredient.standardMethod}
      </p>

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {heading}
      </h1>

      <QuickAnswerBox label={t.common.quickAnswer} text={quickAnswer} />

      {/* Interactive Pre-Filled Mini-Calculator */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="exact-amount" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {params.mode === 'cups-to-grams' ? `${t.common.cups} (US)` : `${t.common.grams} (g)`}
            </label>
            <input
              id="exact-amount"
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-lg font-semibold text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="exact-method" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.ingredientPage.methodLabel}
            </label>
            <select
              id="exact-method"
              value={activeMod}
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

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#F0ECE4] pt-5">
          {params.mode === 'cups-to-grams' ? (
            <>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <p className="text-xs text-amber-800">{t.common.grams}</p>
                <p className="mt-0.5 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                  {formatGrams(result.grams)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <p className="text-xs text-slate-500">{t.common.ounces}</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatOunces(result.ounces)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <p className="text-xs text-slate-500">{t.common.tablespoons}</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatNumber(result.tbsp, 1)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <p className="text-xs text-slate-500">{t.common.milliliters}</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatNumber(result.ml, 0)} ml
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <p className="text-xs text-amber-800">{t.common.cups} (US)</p>
                <p className="mt-0.5 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                  {formatFraction(result.cups)}
                </p>
                <p className="font-mono text-[11px] text-amber-800/80 tabular-nums">
                  {formatNumber(result.cups, 2)} cups
                </p>
              </div>
              <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <p className="text-xs text-slate-500">{t.common.tablespoons}</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatNumber(result.tbsp, 1)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <p className="text-xs text-slate-500">{t.common.ounces}</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatOunces(result.ounces)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <p className="text-xs text-slate-500">{t.common.milliliters}</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatNumber(result.ml, 0)} ml
                </p>
              </div>
            </>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE4] pt-4 text-xs">
          <a
            href={buildLocalePath(locale, `/cups-to-grams/${ingredient.slug}`)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, `/cups-to-grams/${ingredient.slug}`));
            }}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            Full {ingredient.name} guide &amp; chart
          </a>
          <span className="text-slate-500">{ingredient.densityNotes}</span>
        </div>
      </section>

      {/* Sibling Quick Measurements */}
      <section className="no-print mt-8 rounded-xl border border-[#E5E0D8] bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
          Common Measurements for {ingredient.name}
        </h2>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
          {hasVolumeLinks &&
            PROGRAMMATIC_CONFIG.cupQuantities.map((q) => {
              const path = buildLocalePath(locale, `/convert/${q.slug}-cup-${ingredient.slug}-in-grams`);
              const active = params.mode === 'cups-to-grams' && params.qtySlug === q.slug;
              return (
                <a
                  key={`c-${q.slug}`}
                  href={path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(path);
                  }}
                  className={`rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors ${
                    active
                      ? 'border-amber-600 bg-amber-50 text-amber-900 font-semibold'
                      : 'border-[#E5E0D8] bg-[#FAF9F6] text-slate-700 hover:border-amber-500'
                  }`}
                >
                  <div className="font-mono font-semibold tabular-nums">{q.label} cup</div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {formatGrams(q.value * ingredient.gramsPerCup)}
                  </div>
                </a>
              );
            })}
          {hasReverseLinks &&
            PROGRAMMATIC_CONFIG.gramQuantities.map((g) => {
              const path = buildLocalePath(locale, `/convert/${g}-grams-${ingredient.slug}-in-cups`);
              const active = params.mode === 'grams-to-cups' && params.qtyValue === g;
              return (
                <a
                  key={`g-${g}`}
                  href={path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(path);
                  }}
                  className={`rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors ${
                    active
                      ? 'border-amber-600 bg-amber-50 text-amber-900 font-semibold'
                      : 'border-[#E5E0D8] bg-[#FAF9F6] text-slate-700 hover:border-amber-500'
                  }`}
                >
                  <div className="font-mono font-semibold tabular-nums">{g} g</div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {formatFraction(g / ingredient.gramsPerCup)} cup
                  </div>
                </a>
              );
            })}
        </div>
      </section>

      {/* Related Substitutes */}
      {ingredient.substitutes.length > 0 && (
        <section className="no-print mt-6 rounded-xl border border-[#E5E0D8] bg-white p-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
            Related Substitutes
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {ingredient.substitutes.map((sub, i) => (
              <div key={i} className="rounded-lg border border-[#EFECE6] bg-[#FAF9F6] p-3.5">
                {sub.slug ? (
                  <a
                    href={buildLocalePath(locale, `/cups-to-grams/${sub.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(buildLocalePath(locale, `/cups-to-grams/${sub.slug}`));
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700 hover:underline"
                  >
                    {sub.name}
                    <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </a>
                ) : (
                  <span className="text-sm font-semibold text-slate-900">{sub.name}</span>
                )}
                <p className="mt-1 font-mono text-xs text-slate-600">{sub.ratio}</p>
                <p className="mt-1 text-xs text-slate-500">{sub.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="no-print embed-hide mt-6 grid gap-3 sm:grid-cols-2">
        <a
          href={buildLocalePath(locale, '/recipe-converter')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildLocalePath(locale, '/recipe-converter'));
          }}
          className="group flex items-center justify-between rounded-xl border border-[#E5E0D8] bg-white px-4 py-3.5 transition-colors hover:border-amber-500/70"
        >
          <div>
            <p className="font-display text-sm font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
              {t.nav.recipeConverter}
            </p>
            <p className="text-xs text-slate-600">Convert an entire recipe list to grams in one paste.</p>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-600 shrink-0 rtl:rotate-180" />
        </a>
        <a
          href={buildLocalePath(locale, '/baking-substitutions')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildLocalePath(locale, '/baking-substitutions'));
          }}
          className="group flex items-center justify-between rounded-xl border border-[#E5E0D8] bg-white px-4 py-3.5 transition-colors hover:border-amber-500/70"
        >
          <div>
            <p className="font-display text-sm font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
              {t.nav.substitutions || 'Baking Substitutions'}
            </p>
            <p className="text-xs text-slate-600">Explore 32 dairy, egg, gluten, and sugar swaps.</p>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-600 shrink-0 rtl:rotate-180" />
        </a>
      </div>

      <AdSlot slotId="1001002001" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={faqs} />
    </div>
  );
}
