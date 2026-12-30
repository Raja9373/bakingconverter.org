import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatGrams, formatNumber } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

const TARGET_PRESETS = [100, 150, 200, 300, 500];
const RATIO_PRESETS: Array<{ label: string; flourRatio: number; id: string }> = [
  { id: '1:1:1', label: '1:1:1', flourRatio: 1 },
  { id: '1:2:2', label: '1:2:2', flourRatio: 2 },
  { id: '1:3:3', label: '1:3:3', flourRatio: 3 },
  { id: '1:5:5', label: '1:5:5', flourRatio: 5 },
  { id: '1:10:10', label: '1:10:10', flourRatio: 10 },
];

export const SOURDOUGH_FAQS: FAQItem[] = [
  {
    question: 'What does a 1:2:2 sourdough feeding ratio mean?',
    answer:
      'A 1:2:2 feeding uses 1 part seed starter to 2 parts flour and 2 parts water by weight (for example, 40 g starter + 80 g flour + 80 g water = 200 g levain). Higher ratios dilute acidity and take longer to reach peak rise.',
  },
  {
    question: 'How long does sourdough starter take to peak at room temperature?',
    answer:
      'At 24°C (75°F), a 1:1:1 feeding typically peaks in 4–5 hours, a 1:2:2 feeding peaks in 6–8 hours, and a 1:5:5 overnight feeding peaks in 10–12 hours. Cooler rooms add several hours while warmer kitchens speed fermentation.',
  },
  {
    question: 'When should I use a 65% stiff starter instead of 100% hydration?',
    answer:
      'Stiff starters (60–65% hydration, often called lievito madre) ferment gently with mild sweet lactic acidity, making them ideal for enriched panettone, brioche, and softer sandwich loaves.',
  },
];

function estimatePeakWindow(flourRatio: number, tempC: number): string {
  // Base peak hours at 24°C for standard 100% hydration starter
  const baseHours =
    flourRatio <= 1
      ? 4.5
      : flourRatio <= 2
        ? 6.5
        : flourRatio <= 3
          ? 8
          : flourRatio <= 5
            ? 10.5
            : 14;
  // ~10% faster/slower per 2°C away from 24°C
  const tempFactor = Math.pow(1.12, (24 - tempC) / 2);
  const mid = baseHours * tempFactor;
  const lo = Math.max(2, Math.round(mid * 0.85));
  const hi = Math.max(lo + 1, Math.round(mid * 1.15));
  return `${lo}–${hi} hours`;
}

interface SourdoughStarterPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function SourdoughStarterPage({ locale, t, onNavigate }: SourdoughStarterPageProps) {
  const [targetWeight, setTargetWeight] = useState<string>('200');
  const [keepReserve, setKeepReserve] = useState<number>(20);
  const [selectedRatio, setSelectedRatio] = useState<string>('1:2:2');
  const [customFlourRatio, setCustomFlourRatio] = useState<string>('4');
  const [hydration, setHydration] = useState<number>(100);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [tempC, setTempC] = useState<number>(24);

  const flourRatio = useMemo(() => {
    if (selectedRatio === 'custom') {
      return Math.max(0.5, Number.parseFloat(customFlourRatio) || 1);
    }
    return RATIO_PRESETS.find((r) => r.id === selectedRatio)?.flourRatio ?? 2;
  }, [selectedRatio, customFlourRatio]);

  const waterRatio = useMemo(() => flourRatio * (hydration / 100), [flourRatio, hydration]);

  const calc = useMemo(() => {
    const needed = Math.max(0, Number.parseFloat(targetWeight) || 0) + Math.max(0, keepReserve);
    const totalParts = 1 + flourRatio + waterRatio;
    const seed = totalParts > 0 ? needed / totalParts : 0;
    const flour = seed * flourRatio;
    const water = seed * waterRatio;
    return {
      totalYield: needed,
      seed,
      flour,
      water,
      seedPct: needed > 0 ? (seed / needed) * 100 : 0,
      flourPct: needed > 0 ? (flour / needed) * 100 : 0,
      waterPct: needed > 0 ? (water / needed) * 100 : 0,
      peakWindow: estimatePeakWindow(flourRatio, tempC),
    };
  }, [targetWeight, keepReserve, flourRatio, waterRatio, tempC]);

  const displayTemp = tempUnit === 'C' ? `${tempC}°C` : `${Math.round((tempC * 9) / 5 + 32)}°F`;

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: 'Sourdough Starter Calculator' },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        Sourdough Starter &amp; Feeding Ratio Calculator
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">
        Compute exact grams of seed starter, flour, and water for any feeding ratio, hydration style, and target levain yield.
      </p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="To build 200 g of active 100% hydration starter at a 1:2:2 ratio, mix 40 g seed starter with 80 g flour and 80 g warm water. Higher feeding ratios (1:5:5 or 1:10:10) slow fermentation for overnight schedules. Adjust hydration to 65% for stiff lievito madre starters or 80% for semi-stiff doughs."
      />

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Controls */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6 space-y-6">
          {/* Target Yield */}
          <div>
            <label htmlFor="sd-target" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Target Levain / Starter Needed (g)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="sd-target"
                type="number"
                min="20"
                step="10"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                className="w-28 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
              />
              {TARGET_PRESETS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTargetWeight(String(w))}
                  className={`rounded-md px-3 py-2 font-mono text-xs font-semibold cursor-pointer ${
                    Number(targetWeight) === w
                      ? 'bg-amber-600 text-white'
                      : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
                  }`}
                >
                  {w}g
                </button>
              ))}
            </div>
            <label className="mt-3 inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={keepReserve > 0}
                onChange={(e) => setKeepReserve(e.target.checked ? 20 : 0)}
                className="h-4 w-4 accent-amber-600 rounded"
              />
              Add +20 g extra reserve so your jar always keeps seed starter
            </label>
          </div>

          {/* Feeding Ratio */}
          <div className="border-t border-[#F0ECE4] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Feeding Ratio (Starter : Flour : Water)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {RATIO_PRESETS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRatio(r.id)}
                  className={`rounded-md px-3 py-2 font-mono text-xs font-semibold cursor-pointer ${
                    selectedRatio === r.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedRatio('custom')}
                className={`rounded-md px-3 py-2 text-xs font-semibold cursor-pointer ${
                  selectedRatio === 'custom'
                    ? 'bg-amber-600 text-white'
                    : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
                }`}
              >
                Custom
              </button>
            </div>
            {selectedRatio === 'custom' && (
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                <span className="font-mono font-semibold text-slate-900">1 :</span>
                <input
                  type="number"
                  min="0.5"
                  max="20"
                  step="0.5"
                  value={customFlourRatio}
                  onChange={(e) => setCustomFlourRatio(e.target.value)}
                  className="w-20 rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-sm text-center font-semibold"
                />
                <span className="font-mono text-slate-600">
                  : {formatNumber(waterRatio, 1)}
                </span>
              </div>
            )}
          </div>

          {/* Hydration Target */}
          <div className="border-t border-[#F0ECE4] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Starter Hydration Target
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { val: 100, label: '100% Liquid (Standard)' },
                { val: 80, label: '80% Semi-Stiff' },
                { val: 65, label: '65% Stiff (Lievito Madre)' },
              ].map((h) => (
                <button
                  key={h.val}
                  type="button"
                  onClick={() => setHydration(h.val)}
                  className={`rounded-md px-3 py-2 text-xs font-semibold cursor-pointer ${
                    hydration === h.val
                      ? 'bg-slate-900 text-white'
                      : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ambient Temperature Slider */}
          <div className="border-t border-[#F0ECE4] pt-5">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sd-temp" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Room Temperature: <span className="font-mono text-amber-800">{displayTemp}</span>
              </label>
              <div className="inline-flex rounded-md bg-[#F3F0EA] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setTempUnit('C')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${tempUnit === 'C' ? 'bg-white text-slate-900' : 'text-slate-500'}`}
                >
                  °C
                </button>
                <button
                  type="button"
                  onClick={() => setTempUnit('F')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${tempUnit === 'F' ? 'bg-white text-slate-900' : 'text-slate-500'}`}
                >
                  °F
                </button>
              </div>
            </div>
            <input
              id="sd-temp"
              type="range"
              min="16"
              max="30"
              step="1"
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>{tempUnit === 'C' ? '16°C (Cool)' : '61°F (Cool)'}</span>
              <span>{tempUnit === 'C' ? '24°C (Ideal)' : '75°F (Ideal)'}</span>
              <span>{tempUnit === 'C' ? '30°C (Warm)' : '86°F (Warm)'}</span>
            </div>
          </div>
        </section>

        {/* Live Output Panel */}
        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Exact Feeding Weights (1 : {formatNumber(flourRatio, 1)} : {formatNumber(waterRatio, 1)})
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <span className="text-sm font-medium text-amber-900">Seed Starter</span>
                <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatGrams(calc.seed)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <span className="text-sm font-medium text-slate-700">Flour</span>
                <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatGrams(calc.flour)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <span className="text-sm font-medium text-slate-700">Water</span>
                <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatGrams(calc.water)}
                </span>
              </div>
            </div>

            {/* Visual Proportion Bar */}
            <div className="mt-5">
              <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                <div
                  className="bg-amber-600 transition-all duration-150"
                  style={{ width: `${calc.seedPct}%` }}
                  title={`Seed Starter ${formatNumber(calc.seedPct, 0)}%`}
                />
                <div
                  className="bg-slate-700 transition-all duration-150"
                  style={{ width: `${calc.flourPct}%` }}
                  title={`Flour ${formatNumber(calc.flourPct, 0)}%`}
                />
                <div
                  className="bg-sky-500 transition-all duration-150"
                  style={{ width: `${calc.waterPct}%` }}
                  title={`Water ${formatNumber(calc.waterPct, 0)}%`}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 tabular-nums">
                <span>Starter {formatNumber(calc.seedPct, 0)}%</span>
                <span>Flour {formatNumber(calc.flourPct, 0)}%</span>
                <span>Water {formatNumber(calc.waterPct, 0)}%</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#F0ECE4] pt-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Total Yield</p>
                <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {formatGrams(calc.totalYield)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Est. Peak Window</p>
                <p className="font-mono text-lg font-semibold text-amber-800 tabular-nums">
                  {calc.peakWindow}
                </p>
              </div>
            </div>
          </div>

          <a
            href={buildLocalePath(locale, '/bakers-percentage-calculator')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, '/bakers-percentage-calculator'));
            }}
            className="flex items-center justify-between rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 text-sm font-semibold text-slate-900 transition-colors hover:border-amber-500 hover:text-amber-800"
          >
            <span>Open Baker&apos;s Percentage Calculator</span>
            <ArrowRight className="h-4 w-4 text-amber-600 rtl:rotate-180" />
          </a>
        </section>
      </div>

      <AdSlot slotId="1001003003" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={SOURDOUGH_FAQS} />
    </div>
  );
}
