import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { buildLocalePath } from '../i18n';
import type { FAQItem, LocaleCode, LocaleDictionary } from '../types/baking';
import { formatNumber } from '../utils/conversions';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection, QuickAnswerBox } from '../components/SeoContentBlock';

interface ElevationRule {
  id: string;
  ftLabel: string;
  mLabel: string;
  tempDeltaF: number;
  leaveningFactor: number; // e.g. 0.75 = reduce 25%
  sugarDeltaPct: number; // negative %
  liquidAddTbspPerCup: number;
  flourAddTbspPerCup: number;
  timeFactorMin: number;
  timeFactorMax: number;
  note: string;
}

const ELEVATION_RULES: ElevationRule[] = [
  {
    id: '3000',
    ftLabel: '3,000 ft',
    mLabel: '900 m',
    tempDeltaF: 15,
    leaveningFactor: 0.875,
    sugarDeltaPct: -0.05,
    liquidAddTbspPerCup: 1.5,
    flourAddTbspPerCup: 0,
    timeFactorMin: 0.85,
    timeFactorMax: 0.9,
    note: 'Light adjustment: watch cakes and cookies closely in the final 5 minutes.',
  },
  {
    id: '5000',
    ftLabel: '5,000 ft',
    mLabel: '1,500 m',
    tempDeltaF: 20,
    leaveningFactor: 0.75,
    sugarDeltaPct: -0.1,
    liquidAddTbspPerCup: 2.5,
    flourAddTbspPerCup: 1,
    timeFactorMin: 0.78,
    timeFactorMax: 0.82,
    note: 'Standard mountain baking adjustment (Denver / Colorado baseline).',
  },
  {
    id: '7000',
    ftLabel: '7,000 ft',
    mLabel: '2,100 m',
    tempDeltaF: 25,
    leaveningFactor: 0.65,
    sugarDeltaPct: -0.15,
    liquidAddTbspPerCup: 3.5,
    flourAddTbspPerCup: 2,
    timeFactorMin: 0.75,
    timeFactorMax: 0.8,
    note: 'High elevation: reduced air pressure accelerates gas expansion and drying.',
  },
  {
    id: '10000',
    ftLabel: '10,000+ ft',
    mLabel: '3,000+ m',
    tempDeltaF: 25,
    leaveningFactor: 0.55,
    sugarDeltaPct: -0.19,
    liquidAddTbspPerCup: 4,
    flourAddTbspPerCup: 3,
    timeFactorMin: 0.75,
    timeFactorMax: 0.78,
    note: 'Extreme altitude: add extra flour structure and test center early.',
  },
];

export const HIGH_ALTITUDE_FAQS: FAQItem[] = [
  {
    question: 'Why do cakes sink in the middle at high altitude?',
    answer:
      'Lower atmospheric pressure lets air bubbles expand too fast before eggs and flour proteins set. Reducing baking powder/soda by 20–40%, decreasing sugar slightly, and raising oven temperature by 15–25°F helps structure set before collapsing.',
  },
  {
    question: 'How much shorter is baking time at 5,000 to 7,000 feet?',
    answer:
      'Expect cakes, cookies, and muffins to bake roughly 20–25% faster because moisture evaporates more quickly at lower pressure and higher oven settings. Start checking for doneness 5–8 minutes earlier than sea-level recipes state.',
  },
  {
    question: 'Do high-altitude adjustments apply to yeasted bread dough?',
    answer:
      'For yeast dough, slightly reduce yeast (by ~25%) or shorten the first rise since doughs proof faster at elevation, and add 1–2 tablespoons extra water per cup of flour to compensate for drier mountain air.',
  },
];

interface HighAltitudePageProps {
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function HighAltitudePage({ locale, t, onNavigate }: HighAltitudePageProps) {
  const [elevationId, setElevationId] = useState<string>('5000');
  const [unitSystem, setUnitSystem] = useState<'imperial' | 'metric'>('imperial');

  const [baseTemp, setBaseTemp] = useState<string>('350');
  const [baseLeaven, setBaseLeaven] = useState<string>('2');
  const [baseSugar, setBaseSugar] = useState<string>('1');
  const [baseLiquid, setBaseLiquid] = useState<string>('1');
  const [baseFlour, setBaseFlour] = useState<string>('2');
  const [baseTime, setBaseTime] = useState<string>('30');
  const [copied, setCopied] = useState(false);

  const rule = useMemo(
    () => ELEVATION_RULES.find((r) => r.id === elevationId) || ELEVATION_RULES[1],
    [elevationId]
  );

  const switchUnitSystem = (next: 'imperial' | 'metric') => {
    if (next === unitSystem) return;
    if (next === 'metric') {
      setBaseTemp(String(Math.round((((Number(baseTemp) || 350) - 32) * 5) / 9)));
      setBaseSugar(String(Math.round((Number(baseSugar) || 1) * 200)));
      setBaseLiquid(String(Math.round((Number(baseLiquid) || 1) * 237)));
      setBaseFlour(String(Math.round((Number(baseFlour) || 2) * 120)));
    } else {
      setBaseTemp(String(Math.round(((Number(baseTemp) || 177) * 9) / 5 + 32)));
      setBaseSugar(String(Number(((Number(baseSugar) || 200) / 200).toFixed(2))));
      setBaseLiquid(String(Number(((Number(baseLiquid) || 237) / 237).toFixed(2))));
      setBaseFlour(String(Number(((Number(baseFlour) || 240) / 120).toFixed(2))));
    }
    setUnitSystem(next);
  };

  const calc = useMemo(() => {
    const temp = Number.parseFloat(baseTemp) || 0;
    const leaven = Number.parseFloat(baseLeaven) || 0;
    const sugar = Number.parseFloat(baseSugar) || 0;
    const liquid = Number.parseFloat(baseLiquid) || 0;
    const flour = Number.parseFloat(baseFlour) || 0;
    const time = Number.parseFloat(baseTime) || 0;

    const adjTemp =
      unitSystem === 'imperial'
        ? Math.round(temp + rule.tempDeltaF)
        : Math.round(temp + (rule.tempDeltaF * 5) / 9);
    const adjLeaven = leaven * rule.leaveningFactor;
    const adjSugar = sugar * (1 + rule.sugarDeltaPct);

    // Liquid increase: tbsp per cup (1 cup = 16 tbsp = 237 ml)
    const adjLiquid =
      unitSystem === 'imperial'
        ? liquid + liquid * (rule.liquidAddTbspPerCup / 16)
        : liquid + (liquid / 237) * rule.liquidAddTbspPerCup * 15;

    // Flour increase: tbsp per cup (~7.5 g/tbsp for AP flour)
    const adjFlour =
      unitSystem === 'imperial'
        ? flour + flour * (rule.flourAddTbspPerCup / 16)
        : flour + (flour / 120) * rule.flourAddTbspPerCup * 7.5;

    const adjTimeMin = Math.round(time * rule.timeFactorMin);
    const adjTimeMax = Math.round(time * rule.timeFactorMax);

    return {
      temp,
      adjTemp,
      leaven,
      adjLeaven,
      sugar,
      adjSugar,
      liquid,
      adjLiquid,
      flour,
      adjFlour,
      time,
      adjTimeMin,
      adjTimeMax,
    };
  }, [baseTemp, baseLeaven, baseSugar, baseLiquid, baseFlour, baseTime, rule, unitSystem]);

  const handleCopy = async () => {
    const tUnit = unitSystem === 'imperial' ? '°F' : '°C';
    const sUnit = unitSystem === 'imperial' ? 'cups' : 'g';
    const lUnit = unitSystem === 'imperial' ? 'cups' : 'ml';
    const fUnit = unitSystem === 'imperial' ? 'cups' : 'g';
    const text = [
      `High-Altitude Adjusted Recipe (${rule.ftLabel} / ${rule.mLabel}) — bakingconverter.org`,
      `• Oven Temp: ${calc.adjTemp}${tUnit} (from ${calc.temp}${tUnit})`,
      `• Baking Powder/Soda: ${formatNumber(calc.adjLeaven, 2)} tsp (from ${formatNumber(calc.leaven, 2)} tsp)`,
      `• Sugar: ${formatNumber(calc.adjSugar, unitSystem === 'imperial' ? 2 : 0)} ${sUnit} (from ${formatNumber(calc.sugar, unitSystem === 'imperial' ? 2 : 0)} ${sUnit})`,
      `• Liquid: ${formatNumber(calc.adjLiquid, unitSystem === 'imperial' ? 2 : 0)} ${lUnit} (from ${formatNumber(calc.liquid, unitSystem === 'imperial' ? 2 : 0)} ${lUnit})`,
      `• Flour: ${formatNumber(calc.adjFlour, unitSystem === 'imperial' ? 2 : 0)} ${fUnit} (from ${formatNumber(calc.flour, unitSystem === 'imperial' ? 2 : 0)} ${fUnit})`,
      `• Est. Bake Time: ${calc.adjTimeMin}–${calc.adjTimeMax} min (from ${calc.time} min)`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: 'High-Altitude Calculator' },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
        High-Altitude Baking Adjustment Calculator
      </h1>
      <p className="mt-2 text-base text-slate-600 max-w-2xl">
        Adapt sea-level cakes, cookies, muffins, and breads for 3,000 ft to 10,000+ ft elevation so bakes rise evenly without collapsing or drying out.
      </p>

      <QuickAnswerBox
        label={t.common.quickAnswer}
        text="At high altitude (3,000 to 10,000+ ft), raise oven temperature by 15–25°F (8–14°C), cut baking powder or soda by 12–45%, reduce sugar slightly, increase liquid to prevent dryness, and shorten bake time by roughly 20–25%. Select your elevation below to compute adjusted amounts instantly."
      />

      {/* Elevation & Unit Controls */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Elevation
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ELEVATION_RULES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setElevationId(r.id)}
                  className={`rounded-lg px-3.5 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    elevationId === r.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-[#F3F0EA] text-slate-700 hover:bg-[#EAE5DC]'
                  }`}
                >
                  {unitSystem === 'imperial' ? r.ftLabel : r.mLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="inline-flex rounded-lg bg-[#F3F0EA] p-1">
            <button
              type="button"
              onClick={() => switchUnitSystem('imperial')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                unitSystem === 'imperial' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              US (°F / ft / cups)
            </button>
            <button
              type="button"
              onClick={() => switchUnitSystem('metric')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                unitSystem === 'metric' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Metric (°C / m / g)
            </button>
          </div>
        </div>

        {/* Input Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-[#F0ECE4] pt-5">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">
              Oven Temp ({unitSystem === 'imperial' ? '°F' : '°C'})
            </span>
            <input
              type="number"
              value={baseTemp}
              onChange={(e) => setBaseTemp(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Baking Powder / Soda (tsp)</span>
            <input
              type="number"
              step="0.25"
              min="0"
              value={baseLeaven}
              onChange={(e) => setBaseLeaven(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">
              Sugar ({unitSystem === 'imperial' ? 'cups' : 'g'})
            </span>
            <input
              type="number"
              step="any"
              min="0"
              value={baseSugar}
              onChange={(e) => setBaseSugar(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">
              Liquid ({unitSystem === 'imperial' ? 'cups' : 'ml'})
            </span>
            <input
              type="number"
              step="any"
              min="0"
              value={baseLiquid}
              onChange={(e) => setBaseLiquid(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">
              Flour ({unitSystem === 'imperial' ? 'cups' : 'g'})
            </span>
            <input
              type="number"
              step="any"
              min="0"
              value={baseFlour}
              onChange={(e) => setBaseFlour(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Base Bake Time (min)</span>
            <input
              type="number"
              min="1"
              value={baseTime}
              onChange={(e) => setBaseTime(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="mt-6 rounded-2xl border border-[#E5E0D8] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] bg-[#FAF9F6] px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Original vs. High-Altitude Adjusted ({rule.ftLabel} / {rule.mLabel})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{rule.note}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t.common.copied : 'Copy Adjusted Recipe'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 ps-5 pe-3 text-start">Parameter</th>
                <th className="py-2.5 px-3 text-end">Sea-Level Original</th>
                <th className="py-2.5 px-3 text-end">Adjusted ({rule.ftLabel})</th>
                <th className="py-2.5 ps-3 pe-5 text-start">Adjustment Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              <tr>
                <td className="py-3 ps-5 pe-3 font-medium text-slate-900">Oven Temperature</td>
                <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                  {calc.temp}
                  {unitSystem === 'imperial' ? '°F' : '°C'}
                </td>
                <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                  {calc.adjTemp}
                  {unitSystem === 'imperial' ? '°F' : '°C'}
                </td>
                <td className="py-3 ps-3 pe-5 text-xs text-slate-600">
                  +{unitSystem === 'imperial' ? `${rule.tempDeltaF}°F` : `${Math.round((rule.tempDeltaF * 5) / 9)}°C`} to set structure faster
                </td>
              </tr>
              <tr>
                <td className="py-3 ps-5 pe-3 font-medium text-slate-900">Baking Powder / Soda</td>
                <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                  {formatNumber(calc.leaven, 2)} tsp
                </td>
                <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                  {formatNumber(calc.adjLeaven, 2)} tsp
                </td>
                <td className="py-3 ps-3 pe-5 text-xs text-slate-600">
                  Reduce by {Math.round((1 - rule.leaveningFactor) * 100)}% to prevent over-expansion
                </td>
              </tr>
              <tr>
                <td className="py-3 ps-5 pe-3 font-medium text-slate-900">Sugar</td>
                <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                  {formatNumber(calc.sugar, unitSystem === 'imperial' ? 2 : 0)}{' '}
                  {unitSystem === 'imperial' ? 'cups' : 'g'}
                </td>
                <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                  {formatNumber(calc.adjSugar, unitSystem === 'imperial' ? 2 : 0)}{' '}
                  {unitSystem === 'imperial' ? 'cups' : 'g'}
                </td>
                <td className="py-3 ps-3 pe-5 text-xs text-slate-600">
                  Reduce by {Math.abs(Math.round(rule.sugarDeltaPct * 100))}% to strengthen crumb
                </td>
              </tr>
              <tr>
                <td className="py-3 ps-5 pe-3 font-medium text-slate-900">Liquid</td>
                <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                  {formatNumber(calc.liquid, unitSystem === 'imperial' ? 2 : 0)}{' '}
                  {unitSystem === 'imperial' ? 'cups' : 'ml'}
                </td>
                <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                  {formatNumber(calc.adjLiquid, unitSystem === 'imperial' ? 2 : 0)}{' '}
                  {unitSystem === 'imperial' ? 'cups' : 'ml'}
                </td>
                <td className="py-3 ps-3 pe-5 text-xs text-slate-600">
                  +{rule.liquidAddTbspPerCup} tbsp per cup to offset evaporation
                </td>
              </tr>
              <tr>
                <td className="py-3 ps-5 pe-3 font-medium text-slate-900">Flour</td>
                <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                  {formatNumber(calc.flour, unitSystem === 'imperial' ? 2 : 0)}{' '}
                  {unitSystem === 'imperial' ? 'cups' : 'g'}
                </td>
                <td className="py-3 px-3 text-end font-mono font-semibold text-amber-800 tabular-nums">
                  {formatNumber(calc.adjFlour, unitSystem === 'imperial' ? 2 : 0)}{' '}
                  {unitSystem === 'imperial' ? 'cups' : 'g'}
                </td>
                <td className="py-3 ps-3 pe-5 text-xs text-slate-600">
                  {rule.flourAddTbspPerCup > 0
                    ? `+${rule.flourAddTbspPerCup} tbsp per cup for structural support`
                    : 'No extra flour needed at this altitude'}
                </td>
              </tr>
              <tr className="bg-amber-50/35">
                <td className="py-3 ps-5 pe-3 font-semibold text-slate-900">Estimated Bake Time</td>
                <td className="py-3 px-3 text-end font-mono text-slate-600 tabular-nums">
                  {calc.time} min
                </td>
                <td className="py-3 px-3 text-end font-mono font-bold text-amber-900 tabular-nums">
                  {calc.adjTimeMin}–{calc.adjTimeMax} min
                </td>
                <td className="py-3 ps-3 pe-5 text-xs text-slate-700">
                  Shortened ~{Math.round((1 - rule.timeFactorMax) * 100)}–{Math.round((1 - rule.timeFactorMin) * 100)}% — test early
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="no-print flex flex-wrap items-center gap-4 border-t border-[#E5E0D8] px-5 py-3 text-xs">
          <a
            href={buildLocalePath(locale, '/oven-temp')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, '/oven-temp'));
            }}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
          >
            Convert oven temp (°C / °F / Fan)
            <ArrowRight className="h-3 w-3 rtl:rotate-180" />
          </a>
          <a
            href={buildLocalePath(locale, '/pan-converter')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalePath(locale, '/pan-converter'));
            }}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
          >
            Scale cake pan size
            <ArrowRight className="h-3 w-3 rtl:rotate-180" />
          </a>
        </div>
      </section>

      <AdSlot slotId="1001003001" label={t.common.adLabel} className="my-10" />
      <FaqSection heading={t.common.faqHeading} faqs={HIGH_ALTITUDE_FAQS} />
    </div>
  );
}
