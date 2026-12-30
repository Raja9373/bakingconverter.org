import { buildLocalePath } from '../i18n';
import type { LocaleCode, LocaleDictionary } from '../types/baking';
import { Breadcrumbs } from '../components/Breadcrumbs';

type TrustPageKind = 'about' | 'contact' | 'methodology' | 'privacy' | 'terms';

interface TrustPageProps {
  kind: TrustPageKind;
  locale: LocaleCode;
  t: LocaleDictionary;
  onNavigate: (path: string) => void;
}

export function TrustPage({ kind, locale, t, onNavigate }: TrustPageProps) {
  const titles: Record<TrustPageKind, string> = {
    about: t.trustPages.aboutTitle,
    contact: t.trustPages.contactTitle,
    methodology: t.trustPages.methodologyTitle,
    privacy: t.trustPages.privacyTitle,
    terms: t.trustPages.termsTitle,
  };

  return (
    <article className="max-w-3xl">
      <Breadcrumbs
        locale={locale}
        dir={t.dir}
        onNavigate={onNavigate}
        items={[
          { name: t.common.home, href: buildLocalePath(locale, '/') },
          { name: titles[kind] },
        ]}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 mb-2">
        {titles[kind]}
      </h1>
      <p className="text-xs text-slate-500 mb-6">
        Last verified: <time dateTime="2026-12-30">December 30, 2026</time> · BakingConverter Editorial Team
      </p>

      <div className="space-y-5 text-[15px] leading-relaxed text-slate-700">
        {kind === 'about' && (
          <>
            <p>
              <strong>BakingConverter</strong> (www.bakingconverter.org) is an independent,
              fast, client-side kitchen utility built for home bakers, pastry students, and sourdough
              enthusiasts who want consistent results every time they bake.
            </p>
            <p>
              Recipes around the world mix US customary cups, British Imperial ounces, Indian
              ingredient names like maida and desi ghee, European flour grades such as Type 550,
              and competing oven scales. Our goal is to translate those measurements cleanly into
              accurate metric grams with zero clutter, zero logins, and zero server uploads.
            </p>
            <p>
              Every calculator runs completely in your browser so pages load instantaneously even
              on mobile devices in the kitchen.
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Ownership &amp; Independence
            </h2>
            <p>
              BakingConverter is independently operated and not affiliated with any flour brand,
              stand-mixer manufacturer, or recipe network. Display advertising funds free public
              access to all 10 calculators and ad-free embeddable widgets, with zero sponsored
              ingredient rankings.
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Editorial Standards &amp; Updates
            </h2>
            <p>
              Ingredient density entries, substitution ratios, and oven charts are cross-checked
              against standard weights-and-measures references and documented culinary benchmarks.
              Read our complete{' '}
              <a
                href={buildLocalePath(locale, '/methodology')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildLocalePath(locale, '/methodology'));
                }}
                className="font-semibold text-amber-700 hover:underline"
              >
                Density Methodology &amp; Editorial Policy
              </a>
              .
            </p>
          </>
        )}

        {kind === 'methodology' && (
          <>
            <p>
              All base volume-to-weight conversions on BakingConverter use the standard{' '}
              <strong>US customary cup (236.588 ml)</strong>, equivalent to 16 tablespoons or 48
              teaspoons, and the international avoirdupois ounce (28.3495 g).
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Dry Ingredient Benchmarks
            </h2>
            <p>
              Because flour and powdery ingredients compress dramatically, we separate base weights
              from technique modifiers:
            </p>
            <ul className="list-disc ps-5 space-y-2">
              <li>
                <strong>Spoon &amp; level (standard):</strong> 120 g per cup for all-purpose flour,
                127 g for bread flour, 114 g for cake flour, and 85 g for cocoa powder.
              </li>
              <li>
                <strong>Sifted before measuring:</strong> typically 0.88× to 0.90× the spooned
                weight due to incorporated air (~106 g/cup for all-purpose flour).
              </li>
              <li>
                <strong>Scooped / dip-and-sweep:</strong> typically 1.20× to 1.25× denser (~150 g
                for all-purpose flour), which is the leading cause of dry cakes and tough biscuits.
              </li>
              <li>
                <strong>Packed brown sugar:</strong> standardized at 213 g/cup packed, with 1.08×
                for firmly packed and 0.75× for loosely spooned.
              </li>
            </ul>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Oven, Pan &amp; Altitude Calculations
            </h2>
            <p>
              Convection (fan) temperatures apply the culinary standard −20°C rule relative to
              conventional radiant heat. Pan scaling computes both geometric surface-area ratios
              (best for even layer height) and total batter volume ratios (best for deep loaves and
              Bundt tins). High-altitude guidance follows established extension-service baking
              adjustment ranges from 3,000 ft to 10,000+ ft (900 m to 3,000+ m).
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Reference Standards &amp; Review Policy
            </h2>
            <ul className="list-disc ps-5 space-y-2">
              <li>
                <strong>Unit conversion constants:</strong> NIST Handbook 44 customary-to-metric
                definitions (1 US cup = 236.588 ml; 1 avoirdupois oz = 28.3495 g).
              </li>
              <li>
                <strong>Ingredient density &amp; agricultural references:</strong> Cross-checked
                against USDA FoodData Central household-measure records and established culinary
                weight charts for standard flour, sugar, fat, dairy, and syrup densities.
              </li>
              <li>
                <strong>Editorial review cycle:</strong> Automated build checks validate unit math,
                substitute cross-links, and metadata completeness every week; factual density values
                are never altered automatically without human scale verification.
              </li>
            </ul>
          </>
        )}

        {kind === 'contact' && (
          <>
            <p>
              Have a regional ingredient alias to suggest, spotted a density discrepancy, or want to
              share feedback on a locale translation? We welcome corrections backed by scale
              measurements.
            </p>
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-2">
              <p className="text-sm text-slate-600">Editorial &amp; Data Corrections</p>
              <p className="font-mono text-base font-semibold text-slate-900">
                hello@bakingconverter.org
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Please include the ingredient name, brand/country, measuring method (spooned,
                sifted, scooped), and measured gram weight per cup. We also welcome questions about
                our free ad-free embed widgets for recipe blogs.
              </p>
            </div>
            <p className="text-xs text-slate-500">
              Verified corrections are logged and updated in the next release alongside the updated
              verification date on our methodology page.
            </p>
          </>
        )}

        {kind === 'privacy' && (
          <>
            <p>
              BakingConverter is designed as a static, privacy-first web application. All recipe
              parsing, ingredient conversions, pan calculations, and baker&apos;s percentage math
              execute locally inside your browser.
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Data We Do Not Collect
            </h2>
            <p>
              We do not require user accounts, do not upload pasted recipes to any backend server,
              and do not sell personal information. Your dismissed language-banner preference may be
              stored strictly in browser local storage.
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Advertising &amp; Cookies
            </h2>
            <p>
              BakingConverter displays non-intrusive ads via Google AdSense (publisher ID
              pub-9048615701580913) to keep all tools free. Third-party ad vendors may use cookies
              to serve ads based on your prior visits. You can manage personalized ad settings at
              Google Ads Settings at any time. Embed widgets (<code>?embed=true</code>) suppress
              advertising containers entirely.
            </p>
          </>
        )}

        {kind === 'terms' && (
          <>
            <p>
              By using BakingConverter (www.bakingconverter.org), you agree to use the conversion
              calculators and density charts for informational culinary purposes.
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Accuracy Notice
            </h2>
            <p>
              Natural ingredients vary by humidity, grind size, brand, and packing pressure. Always
              use a calibrated digital kitchen scale for critical pastry, macaron, and commercial
              baking formulations.
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-2">
              Intellectual Property &amp; Embed License
            </h2>
            <p>
              Original interface code, conversion tables, and editorial copy belong to
              BakingConverter. You are welcome to print recipe cards, link directly to any
              ingredient or calculator page, and embed our official <code>?embed=true</code> widgets
              on food blogs with the included attribution link intact.
            </p>
          </>
        )}
      </div>
    </article>
  );
}
