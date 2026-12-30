import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PANS, PROGRAMMATIC_CONFIG } from '../data';
import { buildLocalePath } from '../i18n';
import type { BakingPan, FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { calculatePanScale, formatGrams, formatNumber } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmbedWidgetToggle } from '../components/EmbedWidgetToggle';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

export const PAN_FAQS: FAQItem[] = [
  {
    question: 'Should I scale cake batter by surface area or pan volume?',
    answer:
      'Use surface area when moving between pans of similar depth (such as 8-inch to 9-inch round) so every layer bakes at the same height and texture. Use total volume when switching to much deeper tins such as loaf or Bundt pans.',
  },
  {
    question: 'How does switching from an 8-inch round to a 9-inch round affect batter?',
    answer:
      'An 8-inch round pan has 50.3 sq in of surface area while a 9-inch round has 63.6 sq in — a scale factor of 1.27×. If you use the unscaled batter, expect thinner layers that finish baking 4–6 minutes earlier.',
  },
  {
    question: 'Can I use an 8×8 square pan instead of a 9-inch round pan?',
    answer:
      'Yes. An 8×8-inch square pan (64 sq in / 8 cups) and a 9-inch round pan (63.6 sq in / 8 cups) are almost identical in capacity, giving a 1.01× scale factor with virtually unchanged baking times.',
  },
];

function PanVisual({ pan, label, maxArea }: { pan: BakingPan; label: string; maxArea: number }) {
  const ratio = Math.sqrt(pan.surfaceAreaSqIn / maxArea);
  const size = Math.max(46, Math.round(ratio * 116));

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4 min-h-[180px]">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      <div className="flex items-center justify-center flex-1">
        <svg
          width="136"
          height="126"
          viewBox="0 0 136 126"
          role="img"
          aria-label={pan.name}
          className="overflow-visible"
        >
          {pan.shape === 'round' || pan.shape === 'pie' ? (
            <circle
              cx="68"
              cy="63"
              r={size / 2}
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="2"
            />
          ) : pan.shape === 'bundt' ? (
            <>
              <circle
                cx="68"
                cy="63"
                r={size / 2}
                fill="#FEF3C7"
                stroke="#D97706"
                strokeWidth="2"
              />
              <circle
                cx="68"
                cy="63"
                r={size / 5}
                fill="#FAF9F6"
                stroke="#D97706"
                strokeWidth="2"
              />
            </>
          ) : pan.shape === 'rectangular' ? (
            <rect
              x={68 - (size * 1.1) / 2}
              y={63 - (size * 0.76) / 2}
              width={size * 1.1}
              height={size * 0.76}
              rx="6"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="2"
            />
          ) : pan.shape === 'loaf' ? (
            <rect
              x={68 - (size * 1.15) / 2}
              y={63 - (size * 0.56) / 2}
              width={size * 1.15}
              height={size * 0.56}
              rx="5"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="2"
            />
          ) : pan.shape === 'muffin' ? (
            <g fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5">
              {[0, 1, 2, 3].map((col) =>
                [0, 1, 2].map((row) => (
                  <circle key={`${col}-${row}`} cx={35 + col * 22} cy={41 + row * 22} r="8" />
                ))
              )}
            </g>
          ) : (
            <rect
              x={68 - size / 2}
              y={63 - size / 2}
              width={size}
              height={size}
              rx="6"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="2"
            />
          )}
        </svg>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-900">{pan.shortName}</p>
        <p className="font-mono text-[11px] text-slate-500 tabular-nums">
          {pan.surfaceAreaSqIn} sq in · {pan.volumeCups} cups
        </p>
      </div>
    </div>
  );
}

interface PanConverterPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function PanConverterPage({ locale, t, onNavigate }: PanConverterPageProps) {
  const [fromId, setFromId] = useState('round-8');
  const [toId, setToId] = useState('round-9');
  const [mode, setMode] = useState<'area' | 'volume'>('area');

  const fromPan = useMemo(() => PANS.find((p) => p.id === fromId) || PANS[2], [fromId]);
  const toPan = useMemo(() => PANS.find((p) => p.id === toId) || PANS[3], [toId]);

  const result = useMemo(
    () => calculatePanScale(fromPan, toPan, mode),
    [fromPan, toPan, mode]
  );

  const maxArea = useMemo(() => Math.max(...PANS.map((p) => p.surfaceAreaSqIn)), []);

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.panConverter },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {t.panPage.title}
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">{t.panPage.subtitle}</p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Select your original recipe pan and your available tin to compute exact surface-area and total-volume scaling multipliers across round (6 to 10 in), square (8×8, 9×9), rectangular (9×13), loaf (9×5), pie, muffin, and Bundt pans — plus baking time and temperature adjustments."
      />

      {/* Calculator Card */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="pan-from" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.panPage.originalPan}
            </label>
            <select
              id="pan-from"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              {PANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.metricLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pan-to" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.panPage.newPan}
            </label>
            <select
              id="pan-to"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              {PANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.metricLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 me-1">
            {t.panPage.scaleMode}:
          </span>
          <div className="inline-flex rounded-lg bg-[#F3F0EA] p-1">
            <button
              type="button"
              onClick={() => setMode('area')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                mode === 'area' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t.panPage.byArea}
            </button>
            <button
              type="button"
              onClick={() => setMode('volume')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                mode === 'volume' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t.panPage.byVolume}
            </button>
          </div>
        </div>

        {/* Results & SVG Comparison */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12 border-t border-[#F0ECE4] pt-6">
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                {t.panPage.scaleFactor}
              </p>
              <p className="mt-1 font-mono text-5xl font-semibold text-slate-900 tabular-nums">
                {formatNumber(result.activeFactor, 2)}x
              </p>
              <p className="mt-2 font-mono text-xs text-slate-600 tabular-nums">
                {t.panPage.areaLabel}: {formatNumber(result.areaFactor, 2)}x ·{' '}
                {t.panPage.volumeLabel}: {formatNumber(result.volumeFactor, 2)}x
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.panPage.bakeTimeGuidance}
                </p>
                <p className="mt-0.5 text-slate-700">{result.timeGuidance}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.panPage.tempGuidance}
                </p>
                <p className="mt-0.5 text-slate-700">{result.tempGuidance}</p>
              </div>
              <div className="border-t border-[#F0ECE4] pt-3">
                <p className="text-xs font-semibold text-slate-700">{t.panPage.quickRecipeScaler}</p>
                <p className="text-xs text-slate-500 mt-0.5">{t.panPage.quickRecipeHint}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-amber-800 tabular-nums">
                  {formatGrams(200 * result.activeFactor)} flour ·{' '}
                  {formatGrams(150 * result.activeFactor)} butter
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              {t.panPage.comparisonVisual}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <PanVisual pan={fromPan} label={t.panPage.originalPan} maxArea={maxArea} />
              <PanVisual pan={toPan} label={t.panPage.newPan} maxArea={maxArea} />
            </div>
          </div>
        </div>
      </section>

      {/* Pan Dimensions Table */}
      <section className="mt-8 rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
        <div className="border-b border-[#E5E0D8] px-5 py-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {t.panPage.referenceTableHeading}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 ps-5 pe-3 text-start">Pan</th>
                <th className="py-2.5 px-3 text-start">Dimensions</th>
                <th className="py-2.5 px-3 text-end">{t.panPage.areaLabel} (sq in)</th>
                <th className="py-2.5 px-3 text-end">{t.panPage.volumeLabel} (cups)</th>
                <th className="py-2.5 ps-3 pe-5 text-end">vs. 8&quot; Round</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {PANS.map((p) => (
                <tr key={p.id} className="hover:bg-amber-50/35">
                  <td className="py-2.5 ps-5 pe-3 font-medium text-slate-900">{p.name}</td>
                  <td className="py-2.5 px-3 text-xs text-slate-500">{p.metricLabel}</td>
                  <td className="py-2.5 px-3 text-end font-mono text-slate-700 tabular-nums">
                    {formatNumber(p.surfaceAreaSqIn, 1)}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono text-slate-700 tabular-nums">
                    {formatNumber(p.volumeCups, 1)}
                  </td>
                  <td className="py-2.5 ps-3 pe-5 text-end font-mono font-semibold text-amber-800 tabular-nums">
                    {formatNumber(p.surfaceAreaSqIn / 50.27, 2)}x
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Popular Pan Comparisons Internal Links */}
      <section className="no-print mt-8 rounded-xl border border-[#E5E0D8] bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
          Popular Pan Comparisons
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMMATIC_CONFIG.panComparisons.map((c) => {
            const href = buildLocalePath(locale, `/pan-converter/${c.slug}`);
            return (
              <a
                key={c.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-amber-500 hover:bg-amber-50/40"
              >
                {c.label}
              </a>
            );
          })}
        </div>
      </section>

      <a
        href={buildLocalePath(locale, '/pan-volume-calculator')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildLocalePath(locale, '/pan-volume-calculator'));
        }}
        className="no-print group mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Using an Unlabeled or Specialty Tin?
          </p>
          <p className="mt-0.5 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Loaf, Bundt &amp; Specialty Pan Volume Calculator
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Measure custom dimensions in inches or cm to find exact cup/ml capacity and safe 2/3 batter fill.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          Measure pan volume
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </span>
      </a>

      <EmbedWidgetToggle
        locale={locale}
        pathWithoutLocale="/pan-converter"
        toolTitle="Cake Pan Size Converter"
        height={560}
      />

      <AdSlot slotId="1001001006" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={PAN_FAQS} />
    </div>
  );
}
