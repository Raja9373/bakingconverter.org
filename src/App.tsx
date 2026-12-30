import { useCallback, useEffect, useMemo, useState } from 'react';
import { findIngredient, INGREDIENTS, PROGRAMMATIC_CONFIG } from './data';
import { buildLocalePath, detectBrowserLocale, LOCALES, parsePathname } from './i18n';
import type { LocaleCode } from './types/baking';
import { applySeoMeta } from './utils/seo';
import { trackPageView } from './utils/analytics';
import { formatFraction, formatGrams, formatNumber, formatOunces } from './utils/conversions';
import { Layout } from './components/Layout';
import { HOME_FAQS, HomePage } from './pages/HomePage';
import { RECIPE_CONVERTER_FAQS, RecipeConverterPage } from './pages/RecipeConverterPage';
import { HUB_FAQS, IngredientHubPage } from './pages/IngredientHubPage';
import { buildIngredientFaqs, IngredientDetailPage } from './pages/IngredientDetailPage';
import { buildExactConvertFaqs, ExactConvertPage } from './pages/ExactConvertPage';
import { OVEN_FAQS, OvenTempPage } from './pages/OvenTempPage';
import {
  buildOvenPairFaqs,
  buildOvenPairHeading,
  OvenTempPairPage,
} from './pages/OvenTempPairPage';
import { PAN_FAQS, PanConverterPage } from './pages/PanConverterPage';
import {
  buildPanCompareFaqs,
  PanComparePage,
  resolvePanComparison,
} from './pages/PanComparePage';
import { BAKERS_FAQS, BakersPercentagePage } from './pages/BakersPercentagePage';
import { HIGH_ALTITUDE_FAQS, HighAltitudePage } from './pages/HighAltitudePage';
import { SUBSTITUTIONS_FAQS, SubstitutionsPage } from './pages/SubstitutionsPage';
import { SOURDOUGH_FAQS, SourdoughStarterPage } from './pages/SourdoughStarterPage';
import { EGG_SIZE_FAQS, EggSizeConverterPage } from './pages/EggSizeConverterPage';
import { PAN_VOLUME_FAQS, PanVolumeCalculatorPage } from './pages/PanVolumeCalculatorPage';
import { TrustPage } from './pages/TrustPage';
import { NotFoundPage } from './pages/NotFoundPage';

const DISMISS_KEY = 'bc_locale_banner_dismissed';

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [search, setSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );

  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setSearch(window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isEmbed = useMemo(() => new URLSearchParams(search).get('embed') === 'true', [search]);

  const route = useMemo(() => parsePathname(pathname), [pathname]);
  const t = LOCALES[route.locale];

  const suggestionLocale = useMemo<LocaleCode | null>(() => {
    if (bannerDismissed || route.hasLocalePrefix || route.pathWithoutLocale !== '/') return null;
    const detected = detectBrowserLocale();
    if (detected && detected !== 'en') return detected;
    return null;
  }, [bannerDismissed, route.hasLocalePrefix, route.pathWithoutLocale]);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window === 'undefined') return;
    const current = window.location.pathname + window.location.search;
    if (current !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    const [purePath, nextQuery] = nextPath.split('?');
    setPathname(purePath || '/');
    setSearch(nextQuery ? `?${nextQuery}` : '');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectLocale = useCallback(
    (code: LocaleCode) => {
      navigate(buildLocalePath(code, route.pathWithoutLocale));
      try {
        localStorage.setItem(DISMISS_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setBannerDismissed(true);
    },
    [navigate, route.pathWithoutLocale]
  );

  const handleDismissBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = route.locale;
    document.documentElement.dir = t.dir;
  }, [route.locale, t.dir]);

  useEffect(() => {
    const homeCrumb = { name: t.common.home, path: buildLocalePath(route.locale, '/') };

    if (route.page === 'not-found') {
      applySeoMeta({
        title: 'Page Not Found (404) | BakingConverter',
        description:
          'The requested baking conversion page could not be found. Browse 10 free baking calculators and 216 ingredient weight charts at BakingConverter.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/',
        breadcrumbs: [homeCrumb],
        noIndex: true,
      });
      return;
    }

    const isEn = route.locale === 'en';

    if (route.page === 'home') {
      applySeoMeta({
        title: isEn
          ? 'Baking Converter: Cups to Grams & Recipe Scaler Tool'
          : `${t.brand}: ${t.home.heroTitle}`,
        description: isEn
          ? "Convert baking recipes from cups to grams, scale batch sizes, adjust oven temperatures, resize cake pans, and compute baker's percentages accurately."
          : t.home.heroSubtitle,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/',
        breadcrumbs: [homeCrumb],
        faqs: HOME_FAQS,
        webAppName: 'BakingConverter',
      });
    } else if (route.page === 'recipe-converter') {
      applySeoMeta({
        title: isEn
          ? 'Paste-a-Recipe Converter: Cups to Grams & Batch Scaler'
          : `${t.recipeConverter.title} | ${t.brand}`,
        description: isEn
          ? 'Paste any baking recipe to convert cups, fractions, and regional terms like maida or desi ghee into grams and ounces with 0.5x to 3x batch scaling.'
          : t.recipeConverter.subtitle,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/recipe-converter',
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.recipeConverter, path: buildLocalePath(route.locale, '/recipe-converter') },
        ],
        faqs: RECIPE_CONVERTER_FAQS,
        webAppName: 'BakingConverter Smart Recipe Converter',
      });
    } else if (route.page === 'cups-to-grams-hub') {
      applySeoMeta({
        title: isEn
          ? `Cups to Grams Hub: ${INGREDIENTS.length} Global Baking Ingredients`
          : `${t.ingredientPage.hubTitle} | ${t.brand}`,
        description: isEn
          ? `Look up accurate US cups to grams and ounces for ${INGREDIENTS.length} global baking ingredients including flours, sugars, ghee, cocoa, syrups, and substitutes.`
          : t.ingredientPage.hubSubtitle,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/cups-to-grams',
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.cupsToGrams, path: buildLocalePath(route.locale, '/cups-to-grams') },
        ],
        faqs: HUB_FAQS,
        webAppName: 'BakingConverter Ingredient Hub',
      });
    } else if (route.page === 'cups-to-grams-detail') {
      const ing = findIngredient(route.ingredientSlug || '') || INGREDIENTS[0];
      const half = Math.round(ing.gramsPerCup * 0.5);
      applySeoMeta({
        title: `${ing.name}: Cups to Grams Chart (${ing.gramsPerCup}g/Cup)`,
        description: `Convert ${ing.name.toLowerCase()} from cups to grams and ounces: 1 cup equals ${ing.gramsPerCup}g and 1/2 cup equals ${half}g. Includes sifted vs scooped notes and substitutes.`,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: `/cups-to-grams/${ing.slug}`,
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.cupsToGrams, path: buildLocalePath(route.locale, '/cups-to-grams') },
          { name: ing.name, path: buildLocalePath(route.locale, `/cups-to-grams/${ing.slug}`) },
        ],
        faqs: buildIngredientFaqs(ing),
        webAppName: `${ing.name} Cups to Grams Converter`,
      });
    } else if (route.page === 'exact-convert' && route.exactConvert) {
      const params = route.exactConvert;
      const ing = findIngredient(params.ingredientSlug) || INGREDIENTS[0];
      const isVol = params.mode === 'cups-to-grams';
      const title = isVol
        ? `${params.qtyLabel} ${params.qtyValue === 1 ? 'Cup' : 'Cups'} ${ing.name} in Grams | BakingConverter`
        : `${params.qtyLabel}g ${ing.name} in Cups & Tbsp | BakingConverter`;
      const description = isVol
        ? `${params.qtyLabel} US ${params.qtyValue === 1 ? 'cup' : 'cups'} of ${ing.name.toLowerCase()} equals ${formatGrams(params.qtyValue * ing.gramsPerCup)} (${formatOunces((params.qtyValue * ing.gramsPerCup) / 28.3495)}). Adjust sifted, scooped, or packed methods instantly.`
        : `${params.qtyLabel} grams of ${ing.name.toLowerCase()} equals ${formatFraction(params.qtyValue / ing.gramsPerCup)} US cup (${formatNumber((params.qtyValue / ing.gramsPerCup) * 16, 1)} tbsp). Free baking weight-to-cup calculator with substitutes.`;
      applySeoMeta({
        title,
        description,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: route.pathWithoutLocale,
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.cupsToGrams, path: buildLocalePath(route.locale, '/cups-to-grams') },
          { name: ing.name, path: buildLocalePath(route.locale, `/cups-to-grams/${ing.slug}`) },
          {
            name: isVol ? `${params.qtyLabel} cup` : `${params.qtyLabel}g`,
            path: buildLocalePath(route.locale, route.pathWithoutLocale),
          },
        ],
        faqs: buildExactConvertFaqs(ing, params),
        webAppName: `${ing.name} Exact Converter`,
      });
    } else if (route.page === 'oven-temp') {
      applySeoMeta({
        title: isEn
          ? 'Oven Temperature Converter: °C, °F, Gas Mark & Fan'
          : `${t.ovenPage.title} | ${t.brand}`,
        description: isEn
          ? 'Convert oven temperatures between Celsius, Fahrenheit, UK Gas Mark, and convection fan settings (−20°C rule) with a complete 120°C to 260°C baking chart.'
          : t.ovenPage.subtitle,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/oven-temp',
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.ovenTemp, path: buildLocalePath(route.locale, '/oven-temp') },
        ],
        faqs: OVEN_FAQS,
        webAppName: 'BakingConverter Oven Temperature Tool',
      });
    } else if (route.page === 'oven-temp-pair') {
      const pair =
        PROGRAMMATIC_CONFIG.ovenPairs.find((p) => p.slug === route.ovenPairSlug) ||
        PROGRAMMATIC_CONFIG.ovenPairs[2];
      applySeoMeta({
        title: `${buildOvenPairHeading(pair)} Conversion Chart`,
        description: `Convert ${pair.fromScale === 'Gas' ? `Gas Mark ${pair.fromValue}` : `${pair.fromValue}°${pair.fromScale}`} accurately: ${pair.c}°C conventional, ${pair.f}°F, ${pair.fanC}°C fan/convection, and Gas Mark ${pair.gas}. Ideal for ${pair.label.toLowerCase()}.`,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: `/oven-temp/${pair.slug}`,
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.ovenTemp, path: buildLocalePath(route.locale, '/oven-temp') },
          { name: buildOvenPairHeading(pair), path: buildLocalePath(route.locale, `/oven-temp/${pair.slug}`) },
        ],
        faqs: buildOvenPairFaqs(pair),
        webAppName: `${buildOvenPairHeading(pair)} Converter`,
      });
    } else if (route.page === 'pan-converter') {
      applySeoMeta({
        title: isEn
          ? 'Cake Pan Size Converter & Batter Scaler Calculator'
          : `${t.panPage.title} | ${t.brand}`,
        description: isEn
          ? 'Calculate exact batter scaling factors by area or volume between round, square, rectangular, loaf, pie, muffin, and Bundt baking pans with bake times.'
          : t.panPage.subtitle,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/pan-converter',
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.panConverter, path: buildLocalePath(route.locale, '/pan-converter') },
        ],
        faqs: PAN_FAQS,
        webAppName: 'BakingConverter Pan Scaler',
      });
    } else if (route.page === 'pan-compare') {
      const { config, fromPan, toPan } = resolvePanComparison(route.panCompareSlug || '');
      const ratio = (toPan.surfaceAreaSqIn / fromPan.surfaceAreaSqIn).toFixed(2);
      applySeoMeta({
        title: `${fromPan.shortName} to ${toPan.shortName} Pan Converter (${ratio}x)`,
        description: `Convert cake batter from a ${fromPan.shortName} pan to a ${toPan.shortName} pan using the ${ratio}x area scale factor, plus adjusted baking time and oven temperature guidance.`,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: `/pan-converter/${config.slug}`,
        breadcrumbs: [
          homeCrumb,
          { name: t.nav.panConverter, path: buildLocalePath(route.locale, '/pan-converter') },
          { name: config.label, path: buildLocalePath(route.locale, `/pan-converter/${config.slug}`) },
        ],
        faqs: buildPanCompareFaqs(fromPan, toPan),
        webAppName: `${config.label} Pan Scaler`,
      });
    } else if (route.page === 'bakers-percentage') {
      applySeoMeta({
        title: isEn
          ? "Baker's Percentage & Hydration Calculator (Flour 100%)"
          : `${t.bakersPage.title} | ${t.brand}`,
        description: isEn
          ? "Scale sourdough, bread, and pizza formulas with 100% flour baker's percentages. Calculate hydration %, salt, yeast, starter, and total dough weight."
          : t.bakersPage.subtitle,
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/bakers-percentage-calculator',
        breadcrumbs: [
          homeCrumb,
          {
            name: t.nav.bakersPercent,
            path: buildLocalePath(route.locale, '/bakers-percentage-calculator'),
          },
        ],
        faqs: BAKERS_FAQS,
        webAppName: "BakingConverter Baker's Percentage Calculator",
      });
    } else if (route.page === 'high-altitude') {
      applySeoMeta({
        title: 'High-Altitude Baking Calculator: Adjust Temp & Leavening',
        description:
          'Adjust oven temperature, baking powder, sugar, liquid, flour, and bake time for 3,000 to 10,000+ ft elevation. Copy your high-altitude recipe instantly.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/high-altitude-baking-calculator',
        breadcrumbs: [
          homeCrumb,
          {
            name: t.nav.highAltitude || 'High-Altitude Calculator',
            path: buildLocalePath(route.locale, '/high-altitude-baking-calculator'),
          },
        ],
        faqs: HIGH_ALTITUDE_FAQS,
        webAppName: 'BakingConverter High-Altitude Baking Calculator',
      });
    } else if (route.page === 'substitutions') {
      applySeoMeta({
        title: 'Baking Substitutions Finder: 32 Swaps & Exact Ratios',
        description:
          'Find 1:1 baking substitutes for eggs, buttermilk, butter, sugar, flour, and yeast. Filter by vegan, dairy-free, egg-free, gluten-free, and sugar-free.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/baking-substitutions',
        breadcrumbs: [
          homeCrumb,
          {
            name: t.nav.substitutions || 'Baking Substitutions',
            path: buildLocalePath(route.locale, '/baking-substitutions'),
          },
        ],
        faqs: SUBSTITUTIONS_FAQS,
        webAppName: 'BakingConverter Ingredient Substitution Finder',
      });
    } else if (route.page === 'sourdough-starter') {
      applySeoMeta({
        title: 'Sourdough Starter Ratio Calculator: 1:1:1 to 1:10:10',
        description:
          'Calculate exact grams of seed starter, flour, and water for 1:1:1 to 1:10:10 feedings, 65%–100% hydration, and room-temp peak fermentation windows.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/sourdough-starter-calculator',
        breadcrumbs: [
          homeCrumb,
          {
            name: t.nav.sourdough || 'Sourdough Starter',
            path: buildLocalePath(route.locale, '/sourdough-starter-calculator'),
          },
        ],
        faqs: SOURDOUGH_FAQS,
        webAppName: 'BakingConverter Sourdough Starter Calculator',
      });
    } else if (route.page === 'egg-size') {
      applySeoMeta({
        title: 'Egg Size Converter: Small to Jumbo Weights (Grams & Oz)',
        description:
          'Convert baking recipes between Small, Medium, Large, Extra Large, and Jumbo eggs with white and yolk weights plus US, UK, and EU egg grading charts.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/egg-size-converter',
        breadcrumbs: [
          homeCrumb,
          {
            name: t.nav.eggConverter || 'Egg Size Converter',
            path: buildLocalePath(route.locale, '/egg-size-converter'),
          },
        ],
        faqs: EGG_SIZE_FAQS,
        webAppName: 'BakingConverter Egg Size Converter',
      });
    } else if (route.page === 'pan-volume') {
      applySeoMeta({
        title: 'Pan Volume Calculator: Loaf, Bundt & Cake Tin Capacity',
        description:
          'Calculate exact baking pan volume in cups, milliliters, and quarts for loaf, round, springform, and Bundt tins with 2/3 fill guidance and pan matches.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/pan-volume-calculator',
        breadcrumbs: [
          homeCrumb,
          {
            name: t.nav.panVolume || 'Pan Volume Calculator',
            path: buildLocalePath(route.locale, '/pan-volume-calculator'),
          },
        ],
        faqs: PAN_VOLUME_FAQS,
        webAppName: 'BakingConverter Pan Volume Calculator',
      });
    } else {
      const trustTitles: Record<string, string> = {
        about: 'About BakingConverter: Precision Baking Kitchen Tools',
        contact: 'Contact BakingConverter: Feedback & Data Corrections',
        methodology: 'Density Methodology: How Cups to Grams Are Measured',
        privacy: 'Privacy Policy | BakingConverter Static Kitchen Tools',
        terms: 'Terms of Service | BakingConverter Kitchen Utilities',
      };
      const trustDesc: Record<string, string> = {
        about:
          'Learn how BakingConverter helps home bakers and pastry cooks convert US cups, regional aliases, oven heat, and pan sizes accurately in 12 languages.',
        contact:
          'Send regional ingredient aliases, density corrections, or translation feedback to the BakingConverter editorial team at hello@bakingconverter.org.',
        methodology:
          'Understand our US cup volume baseline (236.6 ml), spoon-and-level vs scooped density multipliers, −20°C fan oven rule, and pan-area scaling math.',
        privacy:
          'Read how BakingConverter keeps your recipes private with 100% client-side local calculations, no accounts, and transparent Google AdSense disclosures.',
        terms:
          'Review the terms of service and culinary accuracy notice for using BakingConverter static calculators, tables, and printable recipe weight cards.',
      };
      const trustNames: Record<string, string> = {
        about: t.trustPages.aboutTitle,
        contact: t.trustPages.contactTitle,
        methodology: t.trustPages.methodologyTitle,
        privacy: t.trustPages.privacyTitle,
        terms: t.trustPages.termsTitle,
      };
      const trustSchemaTypes: Record<string, 'AboutPage' | 'ContactPage' | 'TechArticle' | 'WebPage'> = {
        about: 'AboutPage',
        contact: 'ContactPage',
        methodology: 'TechArticle',
        privacy: 'WebPage',
        terms: 'WebPage',
      };
      applySeoMeta({
        title: isEn
          ? trustTitles[route.page] || 'BakingConverter Kitchen Utilities'
          : `${trustNames[route.page] || route.page} | ${t.brand}`,
        description: trustDesc[route.page] || 'Static baking conversion utilities.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: route.pathWithoutLocale,
        breadcrumbs: [
          homeCrumb,
          {
            name: trustNames[route.page] || route.page,
            path: buildLocalePath(route.locale, route.pathWithoutLocale),
          },
        ],
        pageSchemaType: trustSchemaTypes[route.page] || 'WebPage',
        webAppName: 'BakingConverter',
      });
    }

    trackPageView(route.canonicalPath, document.title);
  }, [route, t]);

  return (
    <Layout
      locale={route.locale}
      t={t}
      currentPage={route.page}
      pathWithoutLocale={route.pathWithoutLocale}
      suggestionLocale={isEmbed ? null : suggestionLocale}
      isEmbed={isEmbed}
      onDismissSuggestion={handleDismissBanner}
      onNavigate={navigate}
      onSelectLocale={handleSelectLocale}
    >
      {route.page === 'home' && <HomePage locale={route.locale} t={t} onNavigate={navigate} />}
      {route.page === 'recipe-converter' && (
        <RecipeConverterPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'cups-to-grams-hub' && (
        <IngredientHubPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'cups-to-grams-detail' && (
        <IngredientDetailPage
          slug={route.ingredientSlug || 'all-purpose-flour'}
          locale={route.locale}
          t={t}
          onNavigate={navigate}
        />
      )}
      {route.page === 'exact-convert' && route.exactConvert && (
        <ExactConvertPage
          params={route.exactConvert}
          locale={route.locale}
          t={t}
          onNavigate={navigate}
        />
      )}
      {route.page === 'oven-temp' && (
        <OvenTempPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'oven-temp-pair' && (
        <OvenTempPairPage
          pairSlug={route.ovenPairSlug || '350f-to-c'}
          locale={route.locale}
          t={t}
          onNavigate={navigate}
        />
      )}
      {route.page === 'pan-converter' && (
        <PanConverterPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'pan-compare' && (
        <PanComparePage
          compareSlug={route.panCompareSlug || '8-inch-round-to-9-inch-round'}
          locale={route.locale}
          t={t}
          onNavigate={navigate}
        />
      )}
      {route.page === 'bakers-percentage' && (
        <BakersPercentagePage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'high-altitude' && (
        <HighAltitudePage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'substitutions' && (
        <SubstitutionsPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'sourdough-starter' && (
        <SourdoughStarterPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'egg-size' && (
        <EggSizeConverterPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'pan-volume' && (
        <PanVolumeCalculatorPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {(route.page === 'about' ||
        route.page === 'contact' ||
        route.page === 'methodology' ||
        route.page === 'privacy' ||
        route.page === 'terms') && (
        <TrustPage kind={route.page} locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'not-found' && (
        <NotFoundPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
    </Layout>
  );
}
