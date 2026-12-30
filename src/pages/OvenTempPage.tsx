import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import {
  celsiusToFahrenheit,
  celsiusToFanCelsius,
  celsiusToGasMark,
  fahrenheitToCelsius,
  fanCelsiusToCelsius,
  gasMarkToCelsius,
  OVEN_REFERENCE_CHART,
} from '../utils/conversions';
import { PROGRAMMATIC_CONFIG } from '../data';
import { buildOvenPairHeading } from './OvenTempPairPage';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmbedWidgetToggle } from '../components/EmbedWidgetToggle';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

const GAS_MARKS = ['1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

export const OVEN_FAQS: FAQItem[] = [
  {
    question: 'What is 180°C in Fahrenheit and Gas Mark?',
    answer:
      '180°C (conventional) equals 356°F — commonly rounded to 350°F or 355°F in baking recipes — and corresponds to UK Gas Mark 4. In a fan-assisted or convection oven, set the dial to 160°C.',
  },
  {
    question: 'How do I convert conventional oven temperatures to fan/convection?',
    answer:
      'Apply the −20°C rule: subtract 20°C (or roughly 25°F) from the conventional temperature and begin checking your bake 10–15% earlier because circulating hot air browns exteriors faster.',
  },
  {
    question: 'Why does Gas Mark differ slightly from exact Celsius numbers?',
    answer:
      'British gas ovens step in calibrated notches rather than continuous degrees. Each Gas Mark roughly covers a 10–15°C band; for example, Gas Mark 4 represents the moderate baking window around 175–180°C (350°F).',
  },
];

interface OvenTempPageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function OvenTempPage({ locale, t, onNavigate }: OvenTempPageProps) {
  const [celsius, setCelsius] = useState<string>('180');
  const [fahrenheit, setFahrenheit] = useState<string>('356');
  const [fanCelsius, setFanCelsius] = useState<string>('160');
  const [gasMark, setGasMark] = useState<string>('4');

  const syncFromC = (c: number) => {
    if (!Number.isFinite(c)) return;
    setFahrenheit(String(Math.round(celsiusToFahrenheit(c))));
    setFanCelsius(String(Math.round(celsiusToFanCelsius(c))));
    setGasMark(celsiusToGasMark(c));
  };

  const handleCChange = (val: string) => {
    setCelsius(val);
    const num = Number.parseFloat(val);
    if (Number.isFinite(num)) syncFromC(num);
  };

  const handleFChange = (val: string) => {
    setFahrenheit(val);
    const num = Number.parseFloat(val);
    if (Number.isFinite(num)) {
      const c = fahrenheitToCelsius(num);
      setCelsius(String(Math.round(c)));
      setFanCelsius(String(Math.round(celsiusToFanCelsius(c))));
      setGasMark(celsiusToGasMark(c));
    }
  };

  const handleFanCChange = (val: string) => {
    setFanCelsius(val);
    const num = Number.parseFloat(val);
    if (Number.isFinite(num)) {
      const c = fanCelsiusToCelsius(num);
      setCelsius(String(Math.round(c)));
      setFahrenheit(String(Math.round(celsiusToFahrenheit(c))));
      setGasMark(celsiusToGasMark(c));
    }
  };

  const handleGasChange = (gm: string) => {
    setGasMark(gm);
    const c = gasMarkToCelsius(gm);
    setCelsius(String(c));
    setFahrenheit(String(Math.round(celsiusToFahrenheit(c))));
    setFanCelsius(String(Math.round(celsiusToFanCelsius(c))));
  };

  const currentC = Number.parseFloat(celsius) || 180;
  const fanF = Math.round(celsiusToFahrenheit(celsiusToFanCelsius(currentC)));

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: t.nav.ovenTemp },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        {t.ovenPage.title}
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">{t.ovenPage.subtitle}</p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="Enter any oven setting in Celsius (°C), Fahrenheit (°F), Fan/Convection (°C), or UK Gas Mark to convert all four scales simultaneously. To adapt a conventional bake for a fan-assisted oven, apply the standard minus 20°C rule (subtract 25°F in US ovens) and start checking doneness 10% early."
      />

      {/* Bidirectional Converter Panel */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4">
            <label htmlFor="temp-c" className="block text-xs font-semibold text-slate-600 mb-2">
              {t.ovenPage.celsiusLabel}
            </label>
            <div className="flex items-baseline gap-1.5">
              <input
                id="temp-c"
                type="number"
                value={celsius}
                onChange={(e) => handleCChange(e.target.value)}
                className="w-full bg-transparent font-mono text-3xl font-semibold text-slate-900 focus:outline-none tabular-nums"
              />
              <span className="font-mono text-sm font-semibold text-slate-500">°C</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4">
            <label htmlFor="temp-f" className="block text-xs font-semibold text-slate-600 mb-2">
              {t.ovenPage.fahrenheitLabel}
            </label>
            <div className="flex items-baseline gap-1.5">
              <input
                id="temp-f"
                type="number"
                value={fahrenheit}
                onChange={(e) => handleFChange(e.target.value)}
                className="w-full bg-transparent font-mono text-3xl font-semibold text-slate-900 focus:outline-none tabular-nums"
              />
              <span className="font-mono text-sm font-semibold text-slate-500">°F</span>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <label htmlFor="temp-fan" className="block text-xs font-semibold text-amber-800 mb-2">
              {t.ovenPage.fanCelsiusLabel}
            </label>
            <div className="flex items-baseline gap-1.5">
              <input
                id="temp-fan"
                type="number"
                value={fanCelsius}
                onChange={(e) => handleFanCChange(e.target.value)}
                className="w-full bg-transparent font-mono text-3xl font-semibold text-slate-900 focus:outline-none tabular-nums"
              />
              <span className="font-mono text-sm font-semibold text-amber-800">°C</span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-amber-800/80 tabular-nums">
              {t.ovenPage.fanFahrenheitLabel}: {fanF}°F
            </p>
          </div>

          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4">
            <label htmlFor="temp-gas" className="block text-xs font-semibold text-slate-600 mb-2">
              {t.ovenPage.gasMarkLabel}
            </label>
            <select
              id="temp-gas"
              value={gasMark}
              onChange={(e) => handleGasChange(e.target.value)}
              className="w-full bg-transparent font-mono text-3xl font-semibold text-slate-900 focus:outline-none cursor-pointer"
            >
              {GAS_MARKS.map((gm) => (
                <option key={gm} value={gm}>
                  Mark {gm}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Common Temperature Presets */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F0ECE4] pt-4">
          {[150, 160, 175, 180, 190, 200, 220, 230, 250].map((temp) => (
            <button
              key={temp}
              type="button"
              onClick={() => handleCChange(String(temp))}
              className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                Math.round(currentC) === temp
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
              }`}
            >
              {temp}°C
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600">{t.ovenPage.fanRuleNote}</p>
      </section>

      {/* Quick-Reference Chart */}
      <section className="mt-8 rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
        <div className="border-b border-[#E5E0D8] px-5 py-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {t.ovenPage.chartHeading}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 ps-5 pe-3 text-end">{t.ovenPage.colConventionalC}</th>
                <th className="py-2.5 px-3 text-end">{t.ovenPage.colFahrenheit}</th>
                <th className="py-2.5 px-3 text-end">{t.ovenPage.colFanC}</th>
                <th className="py-2.5 px-3 text-center">{t.ovenPage.colGasMark}</th>
                <th className="py-2.5 ps-3 pe-5 text-start">{t.ovenPage.colDescription}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {OVEN_REFERENCE_CHART.map((row) => {
                const isSelected = Math.abs(currentC - row.c) <= 4;
                return (
                  <tr
                    key={row.c}
                    onClick={() => handleCChange(String(row.c))}
                    className={`cursor-pointer transition-colors hover:bg-amber-50/40 ${
                      isSelected ? 'bg-amber-50/70' : ''
                    }`}
                  >
                    <td className="py-3 ps-5 pe-3 text-end font-mono font-semibold text-slate-900 tabular-nums">
                      {row.c}°C
                    </td>
                    <td className="py-3 px-3 text-end font-mono text-slate-700 tabular-nums">
                      {row.f}°F
                    </td>
                    <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                      {row.fanC}°C
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-600 tabular-nums">
                      {row.gas}
                    </td>
                    <td className="py-3 ps-3 pe-5 text-slate-600">{row.label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Popular Oven Conversions Internal Links */}
      <section className="no-print mt-8 rounded-xl border border-[#E5E0D8] bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
          Popular Oven Conversions
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAMMATIC_CONFIG.ovenPairs.map((pair) => {
            const href = buildLocalePath(locale, `/oven-temp/${pair.slug}`);
            return (
              <a
                key={pair.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm transition-colors hover:border-amber-500 hover:bg-amber-50/40"
              >
                <div className="font-semibold text-slate-900">{buildOvenPairHeading(pair)}</div>
                <div className="mt-0.5 font-mono text-[11px] text-amber-800 tabular-nums">
                  {pair.c}°C · {pair.f}°F · Gas {pair.gas}
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <a
        href={buildLocalePath(locale, '/high-altitude-baking-calculator')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildLocalePath(locale, '/high-altitude-baking-calculator'));
        }}
        className="no-print group mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-5 py-4 transition-colors hover:border-amber-500/70"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Baking Above 3,000 ft (900 m)?
          </p>
          <p className="mt-0.5 font-display text-base font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
            High-Altitude Baking Adjustment Calculator
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Raise oven temperature by +15–25°F and rebalance leavening, sugar, liquids, and bake time.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          Adjust recipe
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </span>
      </a>

      <EmbedWidgetToggle
        locale={locale}
        pathWithoutLocale="/oven-temp"
        toolTitle="Oven Temperature Converter"
        height={500}
      />

      <AdSlot slotId="1001001005" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={OVEN_FAQS} />
    </div>
  );
}
