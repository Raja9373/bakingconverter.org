import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PROGRAMMATIC_CONFIG, type OvenPairConfig } from '../data';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import {
  celsiusToFahrenheit,
  celsiusToFanCelsius,
  celsiusToGasMark,
  fahrenheitToCelsius,
  OVEN_REFERENCE_CHART,
} from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

export function buildOvenPairHeading(pair: OvenPairConfig): string {
  if (pair.fromScale === 'F') return `${pair.fromValue}°F to °C & Fan Oven`;
  if (pair.fromScale === 'C') return `${pair.fromValue}°C to °F & Gas Mark`;
  return `Gas Mark ${pair.fromValue} to °C, °F & Fan`;
}

export function buildOvenPairQuickAnswer(pair: OvenPairConfig): string {
  const fanF = Math.round(celsiusToFahrenheit(pair.fanC));
  if (pair.fromScale === 'F') {
    return `${pair.fromValue}°F converts to ${pair.c}°C in a conventional oven, ${pair.fanC}°C (${fanF}°F) in a fan-assisted or convection oven, and UK Gas Mark ${pair.gas}. This heat level is ideal for: ${pair.label.toLowerCase()}. Always preheat at least 15 minutes before baking.`;
  }
  if (pair.fromScale === 'C') {
    return `${pair.fromValue}°C in a conventional oven equals ${pair.f}°F, ${pair.fanC}°C (${fanF}°F) in a fan/convection oven, and UK Gas Mark ${pair.gas}. Use this setting for ${pair.label.toLowerCase()}. Reduce temperature by 20°C when switching to fan mode.`;
  }
  return `UK Gas Mark ${pair.fromValue} equals ${pair.c}°C in a conventional electric oven, ${pair.fanC}°C (${fanF}°F) in a fan-assisted or convection oven, and ${pair.f}°F on US oven dials. This heat level suits ${pair.label.toLowerCase()}. Always preheat thoroughly before placing cakes or pastry trays on the center rack.`;
}

export function buildOvenPairFaqs(pair: OvenPairConfig): FAQItem[] {
  return [
    {
      question: `What is ${pair.fromScale === 'Gas' ? `Gas Mark ${pair.fromValue}` : `${pair.fromValue}°${pair.fromScale}`} in a fan/convection oven?`,
      answer: `Set a fan-assisted or convection oven to ${pair.fanC}°C (${Math.round(celsiusToFahrenheit(pair.fanC))}°F), following the standard minus 20°C rule relative to ${pair.c}°C conventional heat.`,
    },
    {
      question: `What Gas Mark equals ${pair.c}°C (${pair.f}°F)?`,
      answer: `${pair.c}°C / ${pair.f}°F corresponds to UK Gas Mark ${pair.gas}. Gas Mark steps cover roughly 10–15°C bands on traditional gas ovens.`,
    },
    {
      question: `What foods bake best at ${pair.c}°C (${pair.f}°F)?`,
      answer: `This temperature corresponds to ${pair.label.toLowerCase()}. Check delicate bakes 5 minutes before the end of the recipe window if your oven runs hot.`,
    },
  ];
}

interface OvenTempPairPageProps {
  pairSlug: string;
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function OvenTempPairPage({ pairSlug, locale, t, onNavigate }: OvenTempPairPageProps) {
  const pair = useMemo(
    () =>
      PROGRAMMATIC_CONFIG.ovenPairs.find((p) => p.slug === pairSlug) ||
      PROGRAMMATIC_CONFIG.ovenPairs[2],
    [pairSlug]
  );

  const [celsius, setCelsius] = useState<string>(String(pair.c));
  useEffect(() => {
    setCelsius(String(pair.c));
  }, [pair.c]);
  const cVal = Number.parseFloat(celsius) || pair.c;
  const fVal = Math.round(celsiusToFahrenheit(cVal));
  const fanCVal = Math.round(celsiusToFanCelsius(cVal));
  const fanFVal = Math.round(celsiusToFahrenheit(fanCVal));
  const gasVal = celsiusToGasMark(cVal);

  const faqs = useMemo(() => buildOvenPairFaqs(pair), [pair]);
  const quickAnswer = useMemo(() => buildOvenPairQuickAnswer(pair), [pair]);

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.ovenTemp, href: buildLocalePath(locale, '/oven-temp') },
          { name: buildOvenPairHeading(pair) },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {buildOvenPairHeading(pair)}
      </h1>
      <p className="mt-2 text-base text-slate-600">{pair.label}</p>

      <QuickAnswerBox label={t.common.quickAnswer} text={quickAnswer} />

      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4">
            <label htmlFor="pair-c" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.ovenPage.celsiusLabel}
            </label>
            <input
              id="pair-c"
              type="number"
              value={celsius}
              onChange={(e) => setCelsius(e.target.value)}
              className="w-full bg-transparent font-mono text-3xl font-semibold text-slate-900 focus:outline-none tabular-nums"
            />
          </div>
          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4">
            <label htmlFor="pair-f" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.ovenPage.fahrenheitLabel}
            </label>
            <input
              id="pair-f"
              type="number"
              value={fVal}
              onChange={(e) => {
                const n = Number.parseFloat(e.target.value);
                if (Number.isFinite(n)) setCelsius(String(Math.round(fahrenheitToCelsius(n))));
              }}
              className="w-full bg-transparent font-mono text-3xl font-semibold text-slate-900 focus:outline-none tabular-nums"
            />
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-xs font-semibold text-amber-800 mb-1.5">
              {t.ovenPage.fanCelsiusLabel}
            </p>
            <p className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {fanCVal}°C
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-amber-800/80 tabular-nums">
              {fanFVal}°F fan
            </p>
          </div>
          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4">
            <p className="text-xs font-semibold text-slate-600 mb-1.5">{t.ovenPage.gasMarkLabel}</p>
            <p className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              Mark {gasVal}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE4] pt-4 text-xs">
          <a
            href={buildLocalePath(locale, '/oven-temp')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, '/oven-temp'));
            }}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            Open full oven converter
          </a>
          <span className="text-slate-500">{t.ovenPage.fanRuleNote}</span>
        </div>
      </section>

      {/* Nearby Reference Band */}
      <section className="mt-8 rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
        <div className="border-b border-[#E5E0D8] px-5 py-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Popular Oven Conversions
          </h2>
        </div>
        <div className="grid gap-2 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAMMATIC_CONFIG.ovenPairs.map((p) => {
            const href = buildLocalePath(locale, `/oven-temp/${p.slug}`);
            const isActive = p.slug === pair.slug;
            return (
              <a
                key={p.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                  setCelsius(String(p.c));
                }}
                className={`rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'border-amber-600 bg-amber-50 font-semibold text-amber-900'
                    : 'border-[#E5E0D8] bg-[#FAF9F6] text-slate-700 hover:border-amber-500'
                }`}
              >
                <div className="font-semibold">{buildOvenPairHeading(p)}</div>
                <div className="font-mono text-[11px] text-slate-500 tabular-nums mt-0.5">
                  {p.c}°C · {p.f}°F · Fan {p.fanC}°C
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Compact Nearby Chart */}
      <section className="mt-6 rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 ps-5 pe-3 text-end">°C</th>
                <th className="py-2.5 px-3 text-end">°F</th>
                <th className="py-2.5 px-3 text-end">Fan °C</th>
                <th className="py-2.5 px-3 text-center">Gas</th>
                <th className="py-2.5 ps-3 pe-5 text-start">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {OVEN_REFERENCE_CHART.map((row) => (
                <tr
                  key={row.c}
                  className={Math.abs(row.c - pair.c) <= 8 ? 'bg-amber-50/70' : ''}
                >
                  <td className="py-2.5 ps-5 pe-3 text-end font-mono font-semibold tabular-nums">
                    {row.c}°C
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono tabular-nums">{row.f}°F</td>
                  <td className="py-2.5 px-3 text-end font-mono text-amber-800 font-semibold tabular-nums">
                    {row.fanC}°C
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono tabular-nums">{row.gas}</td>
                  <td className="py-2.5 ps-3 pe-5 text-slate-600">{row.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <a
        href={buildLocalePath(locale, '/high-altitude-baking-calculator')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildLocalePath(locale, '/high-altitude-baking-calculator'));
        }}
        className="no-print embed-hide group mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            Baking Above 3,000 ft (900 m)? Adjust Oven Heat &amp; Leavening
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Use the High-Altitude Baking Calculator to rebalance temp, sugar, liquid, and bake time.
          </p>
        </div>
        <span className="text-xs font-semibold text-amber-700 whitespace-nowrap">
          Open calculator →
        </span>
      </a>

      <AdSlot slotId="1001002002" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={faqs} />
    </div>
  );
}
