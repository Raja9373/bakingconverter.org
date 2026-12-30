import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PANS } from '../data';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatNumber } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

type PanShapeMode = 'rect' | 'round' | 'bundt';
type DimUnit = 'in' | 'cm';

const CU_IN_TO_ML = 16.387064;
const ML_PER_US_CUP = 236.588;
const ML_PER_US_QUART = 946.353;

export const PAN_VOLUME_FAQS: FAQItem[] = [
  {
    question: 'How high should I fill a cake, loaf, or Bundt pan with batter?',
    answer:
      'Fill standard cake tins, springform pans, and Bundt molds no more than two-thirds (67%) full so batter has room to rise without overflowing in the oven. Dense quick breads and pound cake loaves can occasionally stretch to three-quarters full.',
  },
  {
    question: 'How do I measure the volume of a Bundt or tube pan?',
    answer:
      'Measure the top outer diameter, bottom outer diameter, center tube diameter, and interior height. Our calculator subtracts the center chimney cylinder from the tapered frustum volume to give an accurate capacity in cups, milliliters, and quarts.',
  },
  {
    question: 'How many cups does a standard 9×5-inch loaf pan hold?',
    answer:
      'A classic 9×5×3-inch loaf pan holds about 8 US cups (1.9 liters or 2 quarts) filled to the rim, or roughly 5.3 cups of batter at the recommended two-thirds fill level. Always compare volume when substituting loaf tins for round pans.',
  },
];

interface PanVolumeCalculatorPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function PanVolumeCalculatorPage({ locale, t, onNavigate }: PanVolumeCalculatorPageProps) {
  const [shape, setShape] = useState<PanShapeMode>('rect');
  const [unit, setUnit] = useState<DimUnit>('in');

  // Stored internally in current unit for crisp editing
  const [length, setLength] = useState<string>('9');
  const [width, setWidth] = useState<string>('5');
  const [diameter, setDiameter] = useState<string>('9');
  const [topDiameter, setTopDiameter] = useState<string>('10');
  const [bottomDiameter, setBottomDiameter] = useState<string>('7.5');
  const [tubeDiameter, setTubeDiameter] = useState<string>('2.5');
  const [height, setHeight] = useState<string>('3');

  const handleToggleUnit = (nextUnit: DimUnit) => {
    if (nextUnit === unit) return;
    const factor = nextUnit === 'cm' ? 2.54 : 1 / 2.54;
    const conv = (v: string) => {
      const n = Number.parseFloat(v);
      return Number.isFinite(n) && n > 0 ? String(Number((n * factor).toFixed(1))) : v;
    };
    setLength(conv(length));
    setWidth(conv(width));
    setDiameter(conv(diameter));
    setTopDiameter(conv(topDiameter));
    setBottomDiameter(conv(bottomDiameter));
    setTubeDiameter(conv(tubeDiameter));
    setHeight(conv(height));
    setUnit(nextUnit);
  };

  const applyPreset = (
    nextShape: PanShapeMode,
    dims: Partial<{
      length: number;
      width: number;
      diameter: number;
      topDiameter: number;
      bottomDiameter: number;
      tubeDiameter: number;
      height: number;
    }>
  ) => {
    const f = unit === 'cm' ? 2.54 : 1;
    const fmt = (n: number) => String(Number((n * f).toFixed(1)));
    setShape(nextShape);
    if (dims.length !== undefined) setLength(fmt(dims.length));
    if (dims.width !== undefined) setWidth(fmt(dims.width));
    if (dims.diameter !== undefined) setDiameter(fmt(dims.diameter));
    if (dims.topDiameter !== undefined) setTopDiameter(fmt(dims.topDiameter));
    if (dims.bottomDiameter !== undefined) setBottomDiameter(fmt(dims.bottomDiameter));
    if (dims.tubeDiameter !== undefined) setTubeDiameter(fmt(dims.tubeDiameter));
    if (dims.height !== undefined) setHeight(fmt(dims.height));
  };

  const toInches = (val: string) => {
    const n = Number.parseFloat(val);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return unit === 'cm' ? n / 2.54 : n;
  };

  const calc = useMemo(() => {
    const h = toInches(height);
    let cuIn = 0;

    if (shape === 'rect') {
      const l = toInches(length);
      const w = toInches(width);
      cuIn = l * w * h;
    } else if (shape === 'round') {
      const d = toInches(diameter);
      const r = d / 2;
      cuIn = Math.PI * r * r * h;
    } else {
      const rTop = toInches(topDiameter) / 2;
      const rBot = toInches(bottomDiameter) / 2;
      const maxTubeR = Math.min(rTop, rBot) * 0.9;
      const rTube = Math.min(toInches(tubeDiameter) / 2, maxTubeR);
      const outer = ((Math.PI * h) / 3) * (rTop * rTop + rTop * rBot + rBot * rBot);
      const inner = Math.PI * rTube * rTube * h;
      cuIn = Math.max(0, outer - inner);
    }

    const ml = cuIn * CU_IN_TO_ML;
    const cups = ml / ML_PER_US_CUP;
    const quarts = ml / ML_PER_US_QUART;
    const fillCups = cups * (2 / 3);
    const fillMl = ml * (2 / 3);

    return { cuIn, ml, cups, quarts, fillCups, fillMl };
  }, [shape, unit, length, width, diameter, topDiameter, bottomDiameter, tubeDiameter, height]);

  const closestPans = useMemo(() => {
    if (calc.cups <= 0) return [];
    return [...PANS]
      .map((pan) => ({
        pan,
        diff: pan.volumeCups - calc.cups,
        absDiff: Math.abs(pan.volumeCups - calc.cups),
      }))
      .sort((a, b) => a.absDiff - b.absDiff)
      .slice(0, 4);
  }, [calc.cups]);

  const unitLabel = unit === 'in' ? 'in' : 'cm';

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.panVolume || 'Pan Volume Calculator' },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        Loaf, Bundt &amp; Specialty Pan Volume Calculator
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">
        Enter exact tin dimensions in inches or centimeters to compute total capacity, recommended 2/3 batter fill level, and the closest standard baking pans.
      </p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Measure your baking tin’s interior dimensions in inches or centimeters and choose Rectangular/Loaf, Round/Springform, or Bundt/Tube to calculate exact capacity in US cups, milliliters, and quarts. The tool also computes your safe two-thirds batter fill level and matches the closest standard pans from our reference catalog."
      />

      {/* Main Calculator */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        {/* Shape & Unit Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE4] pb-5">
          <div className="inline-flex flex-wrap rounded-lg bg-[#F3F0EA] p-1 gap-1">
            {(
              [
                { id: 'rect', label: 'Rectangular / Loaf' },
                { id: 'round', label: 'Round / Springform' },
                { id: 'bundt', label: 'Bundt / Tube' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShape(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  shape === opt.id
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg bg-[#F3F0EA] p-1">
            <button
              type="button"
              onClick={() => handleToggleUnit('in')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                unit === 'in' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              Inches (in)
            </button>
            <button
              type="button"
              onClick={() => handleToggleUnit('cm')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                unit === 'cm' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              Centimeters (cm)
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick presets:
          </span>
          <button
            type="button"
            onClick={() => applyPreset('rect', { length: 8.5, width: 4.5, height: 2.75 })}
            className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-amber-500 cursor-pointer"
          >
            8.5×4.5&quot; Loaf
          </button>
          <button
            type="button"
            onClick={() => applyPreset('rect', { length: 9, width: 5, height: 3 })}
            className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-amber-500 cursor-pointer"
          >
            9×5&quot; Loaf
          </button>
          <button
            type="button"
            onClick={() => applyPreset('rect', { length: 13, width: 9, height: 2 })}
            className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-amber-500 cursor-pointer"
          >
            9×13&quot; Sheet
          </button>
          <button
            type="button"
            onClick={() => applyPreset('round', { diameter: 9, height: 3 })}
            className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-amber-500 cursor-pointer"
          >
            9&quot; Springform
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset('bundt', {
                topDiameter: 10,
                bottomDiameter: 7.5,
                tubeDiameter: 2.5,
                height: 3.5,
              })
            }
            className="rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-amber-500 cursor-pointer"
          >
            10&quot; Bundt
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Dimension Inputs + Cross-Section Diagram */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {shape === 'rect' && (
                <>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                      Length ({unitLabel})
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                      Width ({unitLabel})
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </label>
                </>
              )}

              {shape === 'round' && (
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                    Diameter ({unitLabel})
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={diameter}
                    onChange={(e) => setDiameter(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                  />
                </label>
              )}

              {shape === 'bundt' && (
                <>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                      Top Outer Diameter ({unitLabel})
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={topDiameter}
                      onChange={(e) => setTopDiameter(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                      Bottom Outer Diameter ({unitLabel})
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={bottomDiameter}
                      onChange={(e) => setBottomDiameter(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                      Center Tube Diameter ({unitLabel})
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={tubeDiameter}
                      onChange={(e) => setTubeDiameter(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </label>
                </>
              )}

              <label className="block">
                <span className="text-xs font-semibold text-slate-600 mb-1.5 block">
                  Interior Height / Depth ({unitLabel})
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            {/* Clean Side-Profile Diagram with 2/3 Fill Guide */}
            <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4 flex flex-col items-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Side Cross-Section · 2/3 Safe Batter Fill
              </p>
              <svg
                width="260"
                height="96"
                viewBox="0 0 260 96"
                role="img"
                aria-label="Pan cross-section showing recommended two-thirds batter fill level"
              >
                {shape === 'bundt' ? (
                  <>
                    <polygon points="34,16 226,16 202,82 58,82" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                    <polygon points="42,38 218,38 202,82 58,82" fill="#FEF3C7" />
                    <rect x="114" y="16" width="32" height="66" fill="#FAF9F6" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1="36" y1="38" x2="224" y2="38" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 3" />
                  </>
                ) : (
                  <>
                    <rect
                      x={shape === 'round' ? 52 : 34}
                      y="16"
                      width={shape === 'round' ? 156 : 192}
                      height="66"
                      rx="4"
                      fill="#FFFFFF"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={shape === 'round' ? 53 : 35}
                      y="38"
                      width={shape === 'round' ? 154 : 190}
                      height="43"
                      rx="3"
                      fill="#FEF3C7"
                    />
                    <line
                      x1={shape === 'round' ? 46 : 28}
                      y1="38"
                      x2={shape === 'round' ? 214 : 232}
                      y2="38"
                      stroke="#D97706"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  </>
                )}
              </svg>
              <p className="mt-1 font-mono text-xs text-amber-800 tabular-nums">
                2/3 Fill Limit: {formatNumber(calc.fillCups, 1)} cups ({formatNumber(calc.fillMl, 0)} ml)
              </p>
            </div>
          </div>

          {/* Capacity Results */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Total Pan Capacity (Filled to Rim)
              </p>
              <p className="mt-1 font-mono text-5xl font-semibold text-slate-900 tabular-nums">
                {formatNumber(calc.cups, 1)}{' '}
                <span className="text-xl font-medium text-amber-800">US cups</span>
              </p>

              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-amber-200/70 pt-4 text-sm">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/70">
                    Milliliters
                  </p>
                  <p className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatNumber(calc.ml, 0)} ml
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/70">
                    Quarts
                  </p>
                  <p className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatNumber(calc.quarts, 2)} qt
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/70">
                    Liters
                  </p>
                  <p className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatNumber(calc.ml / 1000, 2)} L
                  </p>
                </div>
              </div>
            </div>

            {/* Closest Standard Pans Match */}
            <div className="rounded-xl border border-[#E5E0D8] overflow-hidden">
              <div className="border-b border-[#EFECE6] bg-[#FAF9F6] px-4 py-3">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Closest Standard Baking Pans
                </h2>
              </div>
              <div className="divide-y divide-[#F0ECE4]">
                {closestPans.map(({ pan, diff }) => {
                  const pctDiff = calc.cups > 0 ? (diff / calc.cups) * 100 : 0;
                  const diffLabel =
                    Math.abs(pctDiff) < 3
                      ? 'Nearly identical'
                      : `${diff > 0 ? '+' : ''}${formatNumber(diff, 1)} cups (${diff > 0 ? '+' : ''}${formatNumber(pctDiff, 0)}%)`;
                  return (
                    <a
                      key={pan.id}
                      href={buildLocalePath(locale, '/pan-converter')}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(buildLocalePath(locale, '/pan-converter'));
                      }}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-amber-50/40 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{pan.name}</p>
                        <p className="text-xs text-slate-500">{pan.metricLabel}</p>
                      </div>
                      <div className="text-end shrink-0">
                        <p className="font-mono font-semibold text-slate-900 tabular-nums">
                          {formatNumber(pan.volumeCups, 1)} cups
                        </p>
                        <p className="font-mono text-[11px] text-amber-800 tabular-nums">
                          {diffLabel}
                        </p>
                      </div>
                    </a>
                  );
                })}
                {closestPans.length === 0 && (
                  <p className="px-4 py-6 text-center text-sm text-slate-500">
                    Enter positive dimensions to find matching standard pans.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contextual Cross-link to Pan Converter */}
      <a
        href={buildLocalePath(locale, '/pan-converter')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildLocalePath(locale, '/pan-converter'));
        }}
        className="no-print group mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Ready to Resize Your Recipe?
          </p>
          <p className="mt-0.5 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Cake Pan Size Converter &amp; Batter Scaler
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Compare any two standard pans side by side to get exact scaling multipliers and bake-time guidance.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          Scale batter
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </span>
      </a>

      <AdSlot slotId="1001004002" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={PAN_VOLUME_FAQS} />
    </div>
  );
}
