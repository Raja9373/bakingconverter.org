import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatGrams, formatNumber, formatOunces } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

interface EggSpec {
  id: 'small' | 'medium' | 'large' | 'extra-large' | 'jumbo';
  label: string;
  wholeG: number;
  whiteG: number;
  yolkG: number;
  usShellG: string;
  ukGrade: string;
  euGrade: string;
}

const EGG_SIZES: EggSpec[] = [
  {
    id: 'small',
    label: 'Small',
    wholeG: 38,
    whiteG: 24,
    yolkG: 14,
    usShellG: '43 g min',
    ukGrade: 'Small (<53 g)',
    euGrade: 'S (<53 g)',
  },
  {
    id: 'medium',
    label: 'Medium',
    wholeG: 44,
    whiteG: 28,
    yolkG: 16,
    usShellG: '49–55 g',
    ukGrade: 'Medium (53–63 g)',
    euGrade: 'M (53–63 g)',
  },
  {
    id: 'large',
    label: 'Large',
    wholeG: 50,
    whiteG: 32,
    yolkG: 18,
    usShellG: '56–62 g',
    ukGrade: 'Large (63–73 g)',
    euGrade: 'L (63–73 g)',
  },
  {
    id: 'extra-large',
    label: 'Extra Large',
    wholeG: 56,
    whiteG: 36,
    yolkG: 20,
    usShellG: '63–69 g',
    ukGrade: 'Very Large (>73 g)',
    euGrade: 'XL (≥73 g)',
  },
  {
    id: 'jumbo',
    label: 'Jumbo',
    wholeG: 63,
    whiteG: 41,
    yolkG: 22,
    usShellG: '70 g+',
    ukGrade: 'Very Large (73 g+)',
    euGrade: 'XL (73 g+)',
  },
];

export const EGG_SIZE_FAQS: FAQItem[] = [
  {
    question: 'How many medium eggs equal 2 large eggs in baking?',
    answer:
      'Two US large eggs weigh about 100 g out of the shell (50 g each). Since a US medium egg weighs 44 g, use 2 medium eggs plus roughly 12 g of beaten egg — or 1 extra yolk — to match the exact liquid and fat ratio.',
  },
  {
    question: 'How do UK and EU egg sizes compare to US large eggs?',
    answer:
      'US eggs are graded at slightly lower shell weights than European eggs. A UK or EU Medium egg (53–63 g in shell) is closer to a US Large egg (56–62 g), while a UK or EU Large egg (63–73 g) matches a US Extra Large or Jumbo egg.',
  },
  {
    question: 'How much does a large egg white and yolk weigh separately?',
    answer:
      'A standard US large egg weighs about 50 g edible out of the shell: roughly 32 g of egg white (64%) and 18 g of egg yolk (36%). Weighing beaten whole eggs or separated yolks guarantees consistent cakes, custards, and meringues.',
  },
];

function formatPracticalSuggestion(totalGrams: number, target: EggSpec): string {
  const exact = totalGrams / target.wholeG;
  const rounded = Math.round(exact);
  const label = target.label.toLowerCase();
  const plural = (n: number) => `${n} ${label}${n === 1 ? '' : 's'}`;

  if (Math.abs(exact - rounded) <= 0.14 && rounded >= 1) {
    return plural(rounded);
  }

  const floorCount = Math.floor(exact);
  const rem = totalGrams - floorCount * target.wholeG;

  if (rem >= target.yolkG * 0.72 && rem <= target.yolkG * 1.32) {
    return floorCount > 0 ? `${plural(floorCount)} + 1 yolk` : '1 yolk';
  }
  if (rem >= target.whiteG * 0.72 && rem <= target.whiteG * 1.25) {
    return floorCount > 0 ? `${plural(floorCount)} + 1 white` : '1 white';
  }
  if (rem > target.wholeG * 0.74) {
    return plural(floorCount + 1);
  }
  if (floorCount === 0) {
    return `${Math.round(totalGrams)} g beaten egg`;
  }
  return `${plural(floorCount)} + ${Math.round(rem)} g beaten`;
}

interface EggSizeConverterPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function EggSizeConverterPage({ locale, t, onNavigate }: EggSizeConverterPageProps) {
  const [count, setCount] = useState<number>(2);
  const [sourceId, setSourceId] = useState<EggSpec['id']>('large');

  const sourceSpec = useMemo(
    () => EGG_SIZES.find((e) => e.id === sourceId) || EGG_SIZES[2],
    [sourceId]
  );

  const totals = useMemo(() => {
    const whole = sourceSpec.wholeG * count;
    const white = sourceSpec.whiteG * count;
    const yolk = sourceSpec.yolkG * count;
    return { whole, white, yolk };
  }, [sourceSpec, count]);

  const whitePct = Math.round((totals.white / totals.whole) * 100);
  const yolkPct = 100 - whitePct;

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.eggConverter || 'Egg Size Converter' },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        Egg Size Converter &amp; Weight Chart
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">
        Convert baking recipes between Small, Medium, Large, Extra Large, and Jumbo eggs with whole, white, and yolk weights plus US, UK, and EU grading.
      </p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="A standard US Large egg weighs 50 g edible out of the shell (32 g white and 18 g yolk). Select your recipe egg count and size below to see exact equivalents in every other size, total grams and ounces, practical yolk or white adjustments, and US versus UK/EU shell grading."
      />

      {/* Interactive Calculator */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <label
                htmlFor="egg-count-input"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2"
              >
                Number of Eggs ({count})
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="egg-count-input"
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="flex-1 min-w-[140px] accent-amber-600 cursor-pointer"
                />
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={count}
                  onChange={(e) => {
                    const n = Math.max(1, Math.min(12, Number.parseInt(e.target.value, 10) || 1));
                    setCount(n);
                  }}
                  aria-label="Egg count"
                  className="w-16 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-sm font-semibold text-slate-900 text-end tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 6, 12].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCount(preset)}
                    className={`rounded-md px-3 py-1 font-mono text-xs font-semibold cursor-pointer transition-colors ${
                      count === preset
                        ? 'bg-amber-600 text-white'
                        : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Recipe Egg Size (US Edible Weight)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                {EGG_SIZES.map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSourceId(spec.id)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-start text-sm transition-colors cursor-pointer ${
                      sourceId === spec.id
                        ? 'border-amber-600 bg-amber-50/80 text-slate-900 font-semibold'
                        : 'border-[#E5E0D8] bg-[#FAF9F6] text-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <span>{spec.label}</span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {spec.wholeG}g
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Total & White/Yolk Breakdown */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Total Out-of-Shell Weight ({count} {sourceSpec.label})
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <p className="font-mono text-4xl sm:text-5xl font-semibold text-slate-900 tabular-nums">
                  {formatGrams(totals.whole)}
                </p>
                <span className="font-mono text-lg font-medium text-amber-800 tabular-nums">
                  {formatOunces(totals.whole / 28.3495)}
                </span>
              </div>

              {/* White vs Yolk Split */}
              <div className="mt-5">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-amber-200/60 flex">
                  <div
                    className="h-full bg-white border-e border-amber-300"
                    style={{ width: `${whitePct}%` }}
                  />
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${yolkPct}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm border-t border-amber-200/70 pt-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/70">
                      Whole Eggs
                    </p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatGrams(totals.whole)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/70">
                      Whites ({whitePct}%)
                    </p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatGrams(totals.white)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/70">
                      Yolks ({yolkPct}%)
                    </p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatGrams(totals.yolk)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Equivalent Counts Table */}
            <div className="overflow-x-auto rounded-xl border border-[#E5E0D8]">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 ps-4 pe-3 text-start">Target Size</th>
                    <th className="py-2.5 px-3 text-end">Exact Qty</th>
                    <th className="py-2.5 px-3 text-start">Practical Swap</th>
                    <th className="py-2.5 ps-3 pe-4 text-end">Each (g)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE4]">
                  {EGG_SIZES.map((spec) => {
                    const exactQty = totals.whole / spec.wholeG;
                    const isSource = spec.id === sourceSpec.id;
                    return (
                      <tr
                        key={spec.id}
                        className={isSource ? 'bg-amber-50/45' : 'hover:bg-[#FAF9F6]'}
                      >
                        <td className="py-2.5 ps-4 pe-3 font-medium text-slate-900">
                          {spec.label}
                          {isSource && (
                            <span className="ms-2 text-[11px] font-normal text-amber-800">
                              source
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono font-semibold text-slate-900 tabular-nums">
                          {formatNumber(exactQty, 2)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {formatPracticalSuggestion(totals.whole, spec)}
                        </td>
                        <td className="py-2.5 ps-3 pe-4 text-end font-mono text-xs text-slate-500 tabular-nums">
                          {spec.wholeG} g
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* US / UK / EU Egg Grading Comparison */}
      <section className="mt-8 rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
        <div className="border-b border-[#E5E0D8] px-5 py-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            US vs. UK vs. EU Egg Weight Comparison
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Retail carton grades measure eggs in the shell (roughly 10–12% heavier than edible weight out of the shell).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 ps-5 pe-3 text-start">US Size</th>
                <th className="py-2.5 px-3 text-end">US In-Shell</th>
                <th className="py-2.5 px-3 text-end">Edible (Whole)</th>
                <th className="py-2.5 px-3 text-end">White / Yolk</th>
                <th className="py-2.5 px-3 text-start">UK Carton Grade</th>
                <th className="py-2.5 ps-3 pe-5 text-start">EU Carton Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {EGG_SIZES.map((spec) => (
                <tr key={spec.id} className="hover:bg-amber-50/35">
                  <td className="py-3 ps-5 pe-3 font-medium text-slate-900">{spec.label}</td>
                  <td className="py-3 px-3 text-end font-mono text-xs text-slate-600 tabular-nums">
                    {spec.usShellG}
                  </td>
                  <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                    {spec.wholeG} g
                  </td>
                  <td className="py-3 px-3 text-end font-mono text-xs text-slate-600 tabular-nums">
                    {spec.whiteG} g / {spec.yolkG} g
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700">{spec.ukGrade}</td>
                  <td className="py-3 ps-3 pe-5 text-xs text-slate-700">{spec.euGrade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contextual Cross-link to Substitutions */}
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
            Out of Eggs or Baking Egg-Free?
          </p>
          <p className="mt-0.5 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Baking Ingredient Substitution Finder
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Compare flax eggs, chia eggs, applesauce, and aquafaba ratios for cookies, cakes, and meringues.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          View egg substitutes
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </span>
      </a>

      <AdSlot slotId="1001004001" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={EGG_SIZE_FAQS} />
    </div>
  );
}
