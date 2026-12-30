import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { findPan, PANS, PROGRAMMATIC_CONFIG, type PanComparisonConfig } from '../data';
import { buildLocalePath } from '../i18n';
import type { BakingPan, FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { calculatePanScale, formatGrams, formatNumber } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

export function resolvePanComparison(slug: string): {
  config: PanComparisonConfig;
  fromPan: BakingPan;
  toPan: BakingPan;
} {
  const config =
    PROGRAMMATIC_CONFIG.panComparisons.find((c) => c.slug === slug) ||
    PROGRAMMATIC_CONFIG.panComparisons[0];
  const fromPan = findPan(config.fromId) || PANS[2];
  const toPan = findPan(config.toId) || PANS[3];
  return { config, fromPan, toPan };
}

export function buildPanCompareQuickAnswer(fromPan: BakingPan, toPan: BakingPan): string {
  const r = calculatePanScale(fromPan, toPan, 'area');
  return `To convert a recipe from a ${fromPan.shortName} pan (${fromPan.surfaceAreaSqIn} sq in, ${fromPan.volumeCups} cups) to a ${toPan.shortName} pan (${toPan.surfaceAreaSqIn} sq in, ${toPan.volumeCups} cups), multiply every ingredient by ${formatNumber(r.areaFactor, 2)}x based on surface area (or ${formatNumber(r.volumeFactor, 2)}x by total volume). ${r.timeGuidance}`;
}

export function buildPanCompareFaqs(fromPan: BakingPan, toPan: BakingPan): FAQItem[] {
  const r = calculatePanScale(fromPan, toPan, 'area');
  return [
    {
      question: `What is the batter multiplier from ${fromPan.shortName} to ${toPan.shortName}?`,
      answer: `Multiply ingredients by ${formatNumber(r.areaFactor, 2)}x by surface area (${fromPan.surfaceAreaSqIn} → ${toPan.surfaceAreaSqIn} sq in) to keep layer thickness identical, or ${formatNumber(r.volumeFactor, 2)}x by total pan volume.`,
    },
    {
      question: `How should I adjust bake time going from ${fromPan.shortName} to ${toPan.shortName}?`,
      answer: r.timeGuidance,
    },
    {
      question: `Do I need to change oven temperature for a ${toPan.shortName} pan?`,
      answer: r.tempGuidance,
    },
  ];
}

interface PanComparePageProps {
  compareSlug: string;
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function PanComparePage({ compareSlug, locale, t, onNavigate }: PanComparePageProps) {
  const { config, fromPan, toPan } = useMemo(() => resolvePanComparison(compareSlug), [compareSlug]);
  const [mode, setMode] = useState<'area' | 'volume'>('area');
  const [sampleFlour, setSampleFlour] = useState<string>('240');

  const result = useMemo(() => calculatePanScale(fromPan, toPan, mode), [fromPan, toPan, mode]);
  const flourNum = Number.parseFloat(sampleFlour) || 0;
  const faqs = useMemo(() => buildPanCompareFaqs(fromPan, toPan), [fromPan, toPan]);
  const quickAnswer = useMemo(() => buildPanCompareQuickAnswer(fromPan, toPan), [fromPan, toPan]);

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.panConverter, href: buildLocalePath(locale, '/pan-converter') },
          { name: config.label },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {fromPan.shortName} to {toPan.shortName} Pan Conversion
      </h1>
      <p className="mt-2 text-base text-slate-600">
        {fromPan.metricLabel} → {toPan.metricLabel}
      </p>

      <QuickAnswerBox label={t.common.quickAnswer} text={quickAnswer} />

      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="inline-flex rounded-lg bg-[#F3F0EA] p-1">
            <button
              type="button"
              onClick={() => setMode('area')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                mode === 'area' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t.panPage.byArea}
            </button>
            <button
              type="button"
              onClick={() => setMode('volume')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                mode === 'volume' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t.panPage.byVolume}
            </button>
          </div>
          <a
            href={buildLocalePath(locale, '/pan-converter')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, '/pan-converter'));
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            Compare any two pans
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
              {t.panPage.scaleFactor}
            </p>
            <p className="mt-1 font-mono text-5xl font-semibold text-slate-900 tabular-nums">
              {formatNumber(result.activeFactor, 2)}x
            </p>
            <p className="mt-2 font-mono text-xs text-slate-600 tabular-nums">
              Area: {formatNumber(result.areaFactor, 2)}x · Volume: {formatNumber(result.volumeFactor, 2)}x
            </p>
          </div>

          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-5">
            <label htmlFor="pan-sample-flour" className="block text-xs font-semibold text-slate-600 mb-2">
              Quick Weight Scaler (grams)
            </label>
            <input
              id="pan-sample-flour"
              type="number"
              min="0"
              value={sampleFlour}
              onChange={(e) => setSampleFlour(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D8] bg-white px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums"
            />
            <p className="mt-2 text-xs text-slate-600">
              Scaled for {toPan.shortName}:{' '}
              <strong className="font-mono text-amber-800 tabular-nums">
                {formatGrams(flourNum * result.activeFactor)}
              </strong>
            </p>
          </div>

          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-5 space-y-2 text-xs leading-relaxed text-slate-700">
            <p>
              <strong className="text-slate-900">Time:</strong> {result.timeGuidance}
            </p>
            <p>
              <strong className="text-slate-900">Temp:</strong> {result.tempGuidance}
            </p>
          </div>
        </div>
      </section>

      {/* Sibling Pan Comparisons */}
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
                className={`rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                  c.slug === config.slug
                    ? 'border-amber-600 bg-amber-50 font-semibold text-amber-900'
                    : 'border-[#E5E0D8] bg-[#FAF9F6] text-slate-700 hover:border-amber-500'
                }`}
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
        className="no-print embed-hide group mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Using an Unlabeled Loaf, Springform, or Bundt Pan?
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Calculate exact cup/ml volume and safe 2/3 batter fill with the Pan Volume Calculator.
          </p>
        </div>
        <span className="text-xs font-semibold text-amber-700 whitespace-nowrap">
          Measure pan volume →
        </span>
      </a>

      <AdSlot slotId="1001002003" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={faqs} />
    </div>
  );
}
