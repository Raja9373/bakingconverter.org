import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChefHat, Copy, Download, Printer, RotateCcw } from 'lucide-react';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatGrams, formatOunces } from '../utils/conversions';
import { downloadRecipeCardPng } from '../utils/recipeCardCanvas';
import { parseRecipeText, SAMPLE_RECIPES } from '../utils/recipeParser';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

const SCALE_PRESETS = [0.5, 1, 1.5, 2, 3];

export const RECIPE_CONVERTER_FAQS: FAQItem[] = [
  {
    question: 'How does the Smart Recipe Converter handle fractions and ranges?',
    answer:
      'Our parser automatically recognizes mixed fractions like 1 1/2, Unicode symbols like ½ and ¾, decimals, bullets, and ingredient ranges such as 1–2 tbsp. Ranges are scaled proportionally and converted using their midpoint for practical gram estimates.',
  },
  {
    question: 'What happens when a line includes "sifted", "packed", or "melted"?',
    answer:
      'Each ingredient carries exact density multipliers for its packing state. For example, sifted all-purpose flour multiplies by 0.88 (106 g/cup), firmly packed brown sugar adds +8%, and whipped butter adjusts for incorporated air.',
  },
  {
    question: 'Does it recognize regional names like maida, plain flour, or desi ghee?',
    answer:
      'Yes. Built-in regional aliases map UK, European, Indian, and US baking names — including maida, plain flour, Type 550, caster sugar, icing sugar, cornflour, bicarbonate of soda, atta, besan, and desi ghee — directly to their accurate weights.',
  },
];

interface RecipeConverterPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function RecipeConverterPage({ locale, t, onNavigate }: RecipeConverterPageProps) {
  const [input, setInput] = useState<string>(SAMPLE_RECIPES.cookies);
  const [recipeTitle, setRecipeTitle] = useState<string>('');
  const [scale, setScale] = useState<number>(1);
  const [kitchenMode, setKitchenMode] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const parsedLines = useMemo(() => parseRecipeText(input, scale), [input, scale]);

  const stats = useMemo(() => {
    let matchedCount = 0;
    let totalGrams = 0;
    for (const line of parsedLines) {
      if (line.matched && line.grams !== null) {
        matchedCount += 1;
        totalGrams += line.grams;
      }
    }
    return { matchedCount, totalGrams };
  }, [parsedLines]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyClean = async () => {
    const cleanLines = parsedLines
      .filter((l) => !l.isEmpty)
      .map((l) => {
        if (l.isHeader) return `\n${l.ingredientText}:`;
        if (l.matched && l.grams !== null && l.ounces !== null) {
          const modLabel =
            l.modifier && t.modifiers[l.modifier]
              ? ` (${t.modifiers[l.modifier]})`
              : l.modifier
                ? ` (${l.modifier})`
                : '';
          return `• ${formatGrams(l.grams)} (${formatOunces(l.ounces)}) ${l.ingredient?.name || l.ingredientText}${modLabel} [${l.displayQuantity}]`;
        }
        if (l.displayQuantity) {
          return `• ${l.displayQuantity} ${l.ingredientText}${l.notes ? `, ${l.notes}` : ''}`;
        }
        return `• ${l.raw.replace(/^[-*•]\s*/, '')}`;
      })
      .join('\n')
      .trim();

    const header = `Converted Recipe (${scale}x Batch) — bakingconverter.org\n`;
    try {
      await navigator.clipboard.writeText(`${header}${cleanLines}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleLoadSample = (key: keyof typeof SAMPLE_RECIPES) => {
    setInput(SAMPLE_RECIPES[key]);
    setRecipeTitle(t.recipeConverter.samples[key]);
    setCheckedIds({});
  };

  const handleDownloadPng = () => {
    if (parsedLines.every((l) => l.isEmpty)) return;
    downloadRecipeCardPng({
      title: recipeTitle,
      scale,
      lines: parsedLines,
      totalGrams: stats.totalGrams,
      matchedCount: stats.matchedCount,
      modifiers: t.modifiers,
    });
  };

  return (
    <div className={kitchenMode ? 'kitchen-mode' : ''}>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.recipeConverter },
        ]}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            {t.recipeConverter.title}
          </h1>
          <p className="mt-2 text-base text-slate-600 max-w-2xl">{t.recipeConverter.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setKitchenMode((prev) => !prev)}
          className={`no-print inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            kitchenMode
              ? 'bg-slate-900 text-white hover:bg-slate-800'
              : 'border border-[#E5E0D8] bg-white text-slate-800 hover:border-amber-500'
          }`}
        >
          <ChefHat className="h-4 w-4" />
          {kitchenMode ? t.recipeConverter.exitKitchenMode : t.recipeConverter.kitchenMode}
        </button>
      </div>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Paste any free-text baking ingredient list to convert US cups, tablespoons, teaspoons, and sticks into accurate grams and ounces instantly. The parser detects mixed and Unicode fractions, packing modifiers such as sifted, scooped, melted, or firmly packed, and international aliases like maida, plain flour, caster sugar, and desi ghee."
      />

      {/* Toolbar: Batch Scaler + Sample Buttons */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 me-1">
            {t.recipeConverter.batchScaler}
          </span>
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#F3F0EA] p-1">
            {SCALE_PRESETS.map((factor) => (
              <button
                key={factor}
                type="button"
                onClick={() => setScale(factor)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  scale === factor
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900'
                }`}
              >
                {factor}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">{t.recipeConverter.loadSample}:</span>
          {(Object.keys(SAMPLE_RECIPES) as Array<keyof typeof SAMPLE_RECIPES>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleLoadSample(key)}
              className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-amber-500 hover:text-amber-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.recipeConverter.samples[key]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className={`grid gap-6 ${kitchenMode ? 'lg:grid-cols-1' : 'lg:grid-cols-12'} items-start`}>
        {/* Left: Input Textarea */}
        {!kitchenMode && (
          <div className="no-print lg:col-span-5 rounded-xl border border-[#E5E0D8] bg-white p-5">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="recipe-input"
                className="text-sm font-semibold text-slate-900"
              >
                {t.recipeConverter.inputLabel}
              </label>
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setCheckedIds({});
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {t.recipeConverter.clear}
              </button>
            </div>
            <textarea
              id="recipe-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.recipeConverter.inputPlaceholder}
              rows={13}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-3.5 font-mono text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
              Supports <span className="font-mono">1 1/2</span>, <span className="font-mono">½ ¾ ⅓</span>, ranges (<span className="font-mono">1-2</span>), bullets, and regional terms (<span className="font-mono">maida</span>, <span className="font-mono">plain flour</span>, <span className="font-mono">Type 550</span>, <span className="font-mono">desi ghee</span>).
            </p>
          </div>
        )}

        {/* Right: Converted Weight Card */}
        <div
          className={`${kitchenMode ? 'w-full' : 'lg:col-span-7'} print-card rounded-xl border border-[#E5E0D8] bg-white overflow-hidden`}
        >
          <div className="border-b border-[#E5E0D8] bg-[#FAF9F6]/80 px-5 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  {recipeTitle.trim() || t.recipeConverter.outputLabel}{' '}
                  <span className="font-mono text-sm text-amber-700 font-semibold">({scale}x)</span>
                </h2>
                <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {t.recipeConverter.matchedIngredients}: {stats.matchedCount} ·{' '}
                  {t.recipeConverter.totalWeight}: {formatGrams(stats.totalGrams)}
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyClean}
                  disabled={parsedLines.every((l) => l.isEmpty)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? t.common.copied : t.recipeConverter.copyCleanRecipe}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={parsedLines.every((l) => l.isEmpty)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-amber-500 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {t.recipeConverter.printRecipeCard}
                </button>
              </div>
            </div>

            <div className="no-print flex items-center gap-2">
              <input
                type="text"
                value={recipeTitle}
                onChange={(e) => setRecipeTitle(e.target.value)}
                placeholder="Optional recipe title for PNG / Print card (e.g., Brown Butter Cookies)"
                aria-label="Recipe title for downloadable card"
                className="w-full max-w-md rounded-lg border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="print-only px-5 pt-4 text-xs text-slate-500">
            Generated by bakingconverter.org · Batch Scale: {scale}x
          </div>

          {parsedLines.every((l) => l.isEmpty) ? (
            <div className="p-10 text-center text-sm text-slate-500">
              {t.recipeConverter.emptyState}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D8] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 ps-5 pe-3 text-start">{t.recipeConverter.colOriginal}</th>
                    <th className="py-2.5 px-3 text-end">{t.recipeConverter.colMetric}</th>
                    <th className="py-2.5 px-3 text-end">{t.recipeConverter.colImperial}</th>
                    <th className="py-2.5 ps-3 pe-5 text-start">{t.recipeConverter.colNotes}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE4]">
                  {parsedLines.map((line) => {
                    if (line.isEmpty) return null;
                    if (line.isHeader) {
                      return (
                        <tr key={line.id} className="bg-[#FAF9F6]">
                          <td
                            colSpan={4}
                            className="py-2.5 px-5 font-display text-sm font-semibold text-slate-900"
                          >
                            {line.ingredientText}
                          </td>
                        </tr>
                      );
                    }

                    const checked = Boolean(checkedIds[line.id]);
                    const modText = line.modifier
                      ? t.modifiers[line.modifier] || line.modifier
                      : '';

                    return (
                      <tr
                        key={line.id}
                        onClick={() => toggleCheck(line.id)}
                        className={`kitchen-row cursor-pointer transition-colors hover:bg-amber-50/35 ${
                          checked ? 'opacity-45 line-through' : ''
                        }`}
                      >
                        <td className="py-3 ps-5 pe-3 align-top">
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {}}
                              aria-label={line.raw}
                              className="no-print mt-1 h-4 w-4 accent-amber-600 shrink-0 rounded cursor-pointer"
                            />
                            <div>
                              <div className="font-medium text-slate-900">
                                {line.displayQuantity ? (
                                  <span className="font-mono text-amber-800 me-1.5 tabular-nums">
                                    {line.displayQuantity}
                                  </span>
                                ) : null}
                                {line.ingredient ? (
                                  <a
                                    href={buildLocalePath(
                                      locale,
                                      `/cups-to-grams/${line.ingredient.slug}`
                                    )}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      onNavigate(
                                        buildLocalePath(
                                          locale,
                                          `/cups-to-grams/${line.ingredient!.slug}`
                                        )
                                      );
                                    }}
                                    className="hover:text-amber-700 hover:underline"
                                  >
                                    {line.ingredientText}
                                  </a>
                                ) : (
                                  <span>{line.ingredientText}</span>
                                )}
                              </div>
                              {line.matchedAlias &&
                                line.ingredient &&
                                line.matchedAlias.toLowerCase() !==
                                  line.ingredient.name.toLowerCase() && (
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {line.ingredient.name}
                                  </p>
                                )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-end align-top font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {line.grams !== null ? (
                            <span>
                              {line.isApproximate ? '~' : ''}
                              {formatGrams(line.grams)}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-end align-top font-mono text-sm text-slate-600 tabular-nums whitespace-nowrap">
                          {line.ounces !== null ? (
                            <span>
                              {line.isApproximate ? '~' : ''}
                              {formatOunces(line.ounces)}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="py-3 ps-3 pe-5 align-top text-xs text-slate-600">
                          {modText ? (
                            <span>
                              <span className="font-semibold text-amber-800">{modText}</span>
                              {line.modifierMultiplier !== 1 && (
                                <span className="font-mono text-slate-500">
                                  {' '}
                                  ×{line.modifierMultiplier.toFixed(2)}
                                </span>
                              )}
                            </span>
                          ) : line.notes ? (
                            <span>{line.notes}</span>
                          ) : !line.matched ? (
                            <span className="text-slate-400">
                              {t.recipeConverter.unmatchedNote}
                            </span>
                          ) : (
                            <span className="text-slate-400">{line.ingredient?.standardMethod}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <a
        href={buildLocalePath(locale, '/baking-substitutions')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildLocalePath(locale, '/baking-substitutions'));
        }}
        className="no-print group mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Missing an Ingredient?
          </p>
          <p className="mt-0.5 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Baking Ingredient Substitution Finder
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Find 1:1 swaps for eggs, buttermilk, butter, sugar, flour, and leaveners filtered by dietary need.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          Browse swaps
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </span>
      </a>

      <AdSlot slotId="1001001002" label={t.common.adLabel} className="my-10" />

      <FaqSection heading={t.common.faqHeading} faqs={RECIPE_CONVERTER_FAQS} />
    </div>
  );
}
