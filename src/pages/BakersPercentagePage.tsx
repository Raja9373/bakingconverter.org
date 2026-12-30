import { useMemo, useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatGrams, formatNumber, getDoughStyle } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

interface FormulaRow {
  id: string;
  name: string;
  percent: number;
  isWater?: boolean;
  isCustom?: boolean;
}

const PRESETS: Record<string, { label: string; flour: number; rows: FormulaRow[] }> = {
  sourdough: {
    label: 'Sourdough Boule (75%)',
    flour: 500,
    rows: [
      { id: 'water', name: 'Water', percent: 75, isWater: true },
      { id: 'starter', name: 'Active Starter (100% hyd.)', percent: 20 },
      { id: 'salt', name: 'Fine Sea Salt', percent: 2 },
      { id: 'sugar', name: 'Sugar / Honey', percent: 0 },
      { id: 'fat', name: 'Butter / Olive Oil', percent: 0 },
    ],
  },
  sandwich: {
    label: 'Sandwich Bread (65%)',
    flour: 500,
    rows: [
      { id: 'water', name: 'Water / Milk', percent: 65, isWater: true },
      { id: 'starter', name: 'Instant Yeast', percent: 1.5 },
      { id: 'salt', name: 'Fine Table Salt', percent: 2 },
      { id: 'sugar', name: 'Sugar / Honey', percent: 6 },
      { id: 'fat', name: 'Unsalted Butter', percent: 8 },
    ],
  },
  pizza: {
    label: 'Neapolitan Pizza (68%)',
    flour: 600,
    rows: [
      { id: 'water', name: 'Cool Water', percent: 68, isWater: true },
      { id: 'starter', name: 'Dry Yeast', percent: 0.4 },
      { id: 'salt', name: 'Sea Salt', percent: 2.8 },
      { id: 'sugar', name: 'Sugar', percent: 0 },
      { id: 'fat', name: 'Extra Virgin Olive Oil', percent: 2 },
    ],
  },
  ciabatta: {
    label: 'Ciabatta (82%)',
    flour: 500,
    rows: [
      { id: 'water', name: 'Water', percent: 82, isWater: true },
      { id: 'starter', name: 'Instant Yeast', percent: 0.8 },
      { id: 'salt', name: 'Salt', percent: 2.2 },
      { id: 'sugar', name: 'Sugar', percent: 0 },
      { id: 'fat', name: 'Olive Oil', percent: 3 },
    ],
  },
};

export const BAKERS_FAQS: FAQItem[] = [
  {
    question: 'What does 75% hydration mean in baker’s percentages?',
    answer:
      'Every ingredient in baker’s math is expressed relative to total flour weight (100%). At 75% hydration, a loaf with 500 g of flour contains 375 g of water — creating an airy, open crumb suited to artisan sourdough and country loaves.',
  },
  {
    question: 'Why do baker’s percentages add up to more than 100%?',
    answer:
      'Because total flour itself equals 100%, every additional ingredient (water, salt, yeast, butter, sugar) adds on top of that baseline. A classic country loaf typically totals 175% to 197% across all formula ingredients.',
  },
  {
    question: 'How do I scale a recipe to an exact number of loaves?',
    answer:
      'Switch the calculator to "Target Dough / Loaves", enter your loaf count and weight per loaf (for example, 2 loaves × 900 g = 1,800 g total), and the tool back-calculates the exact grams of flour and every other ingredient automatically.',
  },
];

interface BakersPercentagePageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function BakersPercentagePage({ locale, t, onNavigate }: BakersPercentagePageProps) {
  const [scaleMode, setScaleMode] = useState<'flour' | 'dough'>('flour');
  const [flourGrams, setFlourGrams] = useState<number>(500);
  const [loafCount, setLoafCount] = useState<number>(2);
  const [loafWeight, setLoafWeight] = useState<number>(850);
  const [rows, setRows] = useState<FormulaRow[]>(PRESETS.sourdough.rows);
  const [newName, setNewName] = useState('');
  const [newPct, setNewPct] = useState('10');

  const totalPercent = useMemo(
    () => 100 + rows.reduce((sum, r) => sum + (Number.isFinite(r.percent) ? r.percent : 0), 0),
    [rows]
  );

  const effectiveFlour = useMemo(() => {
    if (scaleMode === 'flour') return Math.max(0, flourGrams);
    const target = Math.max(0, loafCount * loafWeight);
    return totalPercent > 0 ? (target * 100) / totalPercent : 0;
  }, [scaleMode, flourGrams, loafCount, loafWeight, totalPercent]);

  const totalDough = useMemo(
    () => (effectiveFlour * totalPercent) / 100,
    [effectiveFlour, totalPercent]
  );

  const hydration = useMemo(() => {
    const waterRow = rows.find((r) => r.isWater);
    return waterRow ? waterRow.percent : 0;
  }, [rows]);

  const updateRowPct = (id: string, val: string) => {
    const num = Number.parseFloat(val);
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, percent: Number.isFinite(num) && num >= 0 ? num : 0 } : r))
    );
  };

  const handleAddCustom = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const pct = Math.max(0, Number.parseFloat(newPct) || 0);
    setRows((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, name: trimmed, percent: pct, isCustom: true },
    ]);
    setNewName('');
    setNewPct('10');
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const loadPreset = (key: string) => {
    const p = PRESETS[key];
    if (!p) return;
    setFlourGrams(p.flour);
    setRows(p.rows.map((r) => ({ ...r })));
  };

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.bakersPercent },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {t.bakersPage.title}
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">{t.bakersPage.subtitle}</p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Baker's percentage sets total flour weight at exactly 100% and expresses water (hydration), salt, yeast or starter, sugar, and fat as percentages of flour. Adjust percentages live or switch to target dough mode to compute exact gram weights for any number of loaves in seconds."
      />

      {/* Preset Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E0D8] bg-white p-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 me-1">
          {t.bakersPage.presetsLabel}:
        </span>
        {Object.entries(PRESETS).map(([key, preset]) => (
          <button
            key={key}
            type="button"
            onClick={() => loadPreset(key)}
            className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 hover:text-amber-800 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Main Calculator */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Formula Table */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#F0ECE4] pb-5">
            <div className="inline-flex rounded-lg bg-[#F3F0EA] p-1">
              <button
                type="button"
                onClick={() => setScaleMode('flour')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  scaleMode === 'flour' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {t.bakersPage.modeByFlour}
              </button>
              <button
                type="button"
                onClick={() => setScaleMode('dough')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  scaleMode === 'dough' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {t.bakersPage.modeByDough}
              </button>
            </div>

            {scaleMode === 'flour' ? (
              <div className="flex items-center gap-2">
                <label htmlFor="flour-input" className="text-xs font-semibold text-slate-600">
                  {t.bakersPage.totalFlourLabel}
                </label>
                <input
                  id="flour-input"
                  type="number"
                  min="0"
                  step="50"
                  value={flourGrams}
                  onChange={(e) => setFlourGrams(Number.parseFloat(e.target.value) || 0)}
                  className="w-28 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-sm font-semibold text-slate-900 text-end focus:border-amber-500 focus:bg-white focus:outline-none"
                />
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span>{t.bakersPage.loafCountLabel}</span>
                  <input
                    type="number"
                    min="1"
                    value={loafCount}
                    onChange={(e) => setLoafCount(Math.max(1, Number.parseInt(e.target.value, 10) || 1))}
                    className="w-16 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-sm font-semibold text-slate-900 text-end"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span>{t.bakersPage.loafWeightLabel}</span>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    value={loafWeight}
                    onChange={(e) => setLoafWeight(Math.max(0, Number.parseFloat(e.target.value) || 0))}
                    className="w-24 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-sm font-semibold text-slate-900 text-end"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5E0D8] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2 text-start">{t.bakersPage.colIngredient}</th>
                  <th className="py-2 px-3 text-end">{t.bakersPage.colPercent}</th>
                  <th className="py-2 px-3 text-end">{t.bakersPage.colWeight}</th>
                  <th className="py-2 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE4]">
                {/* Flour Anchor Row */}
                <tr className="bg-amber-50/40">
                  <td className="py-3 font-semibold text-slate-900">Total Flour (Base)</td>
                  <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                    100%
                  </td>
                  <td className="py-3 px-3 text-end font-mono font-semibold text-slate-900 tabular-nums">
                    {formatGrams(effectiveFlour)}
                  </td>
                  <td />
                </tr>

                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-2.5 font-medium text-slate-800">{row.name}</td>
                    <td className="py-2.5 px-3 text-end">
                      <div className="inline-flex items-center justify-end gap-1">
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={row.percent}
                          onChange={(e) => updateRowPct(row.id, e.target.value)}
                          aria-label={`${row.name} percentage`}
                          className="w-20 rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-sm text-end text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none tabular-nums"
                        />
                        <span className="font-mono text-xs text-slate-500">%</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-end font-mono font-semibold text-slate-900 tabular-nums">
                      {formatGrams((effectiveFlour * row.percent) / 100)}
                    </td>
                    <td className="py-2.5 text-end">
                      {row.isCustom && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          aria-label={t.bakersPage.remove}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {/* Totals */}
                <tr className="border-t-2 border-[#E5E0D8] bg-[#FAF9F6]">
                  <td className="py-3 font-semibold text-slate-900">{t.bakersPage.totalDoughLabel}</td>
                  <td className="py-3 px-3 text-end font-mono font-semibold text-slate-700 tabular-nums">
                    {formatNumber(totalPercent, 1)}%
                  </td>
                  <td className="py-3 px-3 text-end font-mono text-base font-bold text-slate-900 tabular-nums">
                    {formatGrams(totalDough)}
                  </td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>

          {/* Add Custom Ingredient */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F0ECE4] pt-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.bakersPage.customNamePlaceholder}
              className="flex-1 min-w-[160px] rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                step="0.5"
                value={newPct}
                onChange={(e) => setNewPct(e.target.value)}
                className="w-20 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-2 font-mono text-sm text-end text-slate-900"
              />
              <span className="font-mono text-xs text-slate-500">%</span>
            </div>
            <button
              type="button"
              onClick={handleAddCustom}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.bakersPage.addIngredient}
            </button>
          </div>
        </div>

        {/* Right: Summary & Hydration Meter */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
              {t.bakersPage.hydrationLabel}
            </p>
            <p className="mt-1 font-mono text-5xl font-semibold text-slate-900 tabular-nums">
              {formatNumber(hydration, 0)}%
            </p>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-amber-200/70">
              <div
                className="h-full rounded-full bg-amber-600 transition-transform duration-150"
                style={{ width: `${Math.min(100, Math.max(0, ((hydration - 45) / 50) * 100))}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-amber-900/70 tabular-nums">
              <span>50%</span>
              <span>65%</span>
              <span>75%</span>
              <span>90%+</span>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-amber-800">
              {t.bakersPage.doughStyleLabel}
            </p>
            <p className="mt-1 text-sm text-slate-800">{getDoughStyle(hydration)}</p>
          </div>

          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{t.bakersPage.totalDoughLabel}</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatGrams(totalDough)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{t.bakersPage.totalPercentLabel}</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatNumber(totalPercent, 1)}%
              </span>
            </div>
            <div className="flex items-center justify-between text-sm border-t border-[#F0ECE4] pt-3">
              <span className="text-slate-600">Flour Base (100%)</span>
              <span className="font-mono font-semibold text-amber-800 tabular-nums">
                {formatGrams(effectiveFlour)}
              </span>
            </div>
          </div>

          <a
            href={buildLocalePath(locale, '/sourdough-starter-calculator')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, '/sourdough-starter-calculator'));
            }}
            className="no-print group block rounded-xl border border-[#E5E0D8] bg-white p-4 transition-colors hover:border-amber-500/70"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Levain &amp; Feeding Ratios
            </p>
            <p className="mt-1 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
              Sourdough Starter Calculator
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Build the exact weight of active starter (1:1:1 to 1:10:10) and check peak fermentation timing.
            </p>
            <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
              Open calculator
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </span>
          </a>
        </div>
      </section>

      <AdSlot slotId="1001001007" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={BAKERS_FAQS} />
    </div>
  );
}
