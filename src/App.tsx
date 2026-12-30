import { useCallback, useEffect, useMemo, useState } from 'react';
import { INGREDIENTS } from './data';
import { buildLocalePath, detectBrowserLocale, LOCALES, parsePathname } from './i18n';
import type { LocaleCode } from './types/baking';
import { applySeoMeta } from './utils/seo';
import { Layout } from './components/Layout';
import { HOME_FAQS, HomePage } from './pages/HomePage';
import { RECIPE_CONVERTER_FAQS, RecipeConverterPage } from './pages/RecipeConverterPage';
import { HUB_FAQS, IngredientHubPage } from './pages/IngredientHubPage';
import { buildIngredientFaqs, IngredientDetailPage } from './pages/IngredientDetailPage';
import { OVEN_FAQS, OvenTempPage } from './pages/OvenTempPage';
import { PAN_FAQS, PanConverterPage } from './pages/PanConverterPage';
import { BAKERS_FAQS, BakersPercentagePage } from './pages/BakersPercentagePage';
import { TrustPage } from './pages/TrustPage';

const DISMISS_KEY = 'bc_locale_banner_dismissed';

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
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
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const route = useMemo(() => parsePathname(pathname), [pathname]);
  const t = LOCALES[route.locale];

  // Non-blocking suggestion only on unprefixed "/" when browser language is non-English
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
    const purePath = nextPath.split('?')[0] || '/';
    setPathname(purePath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectLocale = useCallback(
    (code: LocaleCode) => {
      const target = buildLocalePath(code, route.pathWithoutLocale);
      navigate(target);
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

  // Apply html lang & dir (full RTL for Arabic)
  useEffect(() => {
    document.documentElement.lang = route.locale;
    document.documentElement.dir = t.dir;
  }, [route.locale, t.dir]);

  // Apply dynamic SEO title, meta description, canonical, hreflang cluster, and JSON-LD
  useEffect(() => {
    const homeCrumb = { name: t.common.home, path: buildLocalePath(route.locale, '/') };

    if (route.page === 'home') {
      applySeoMeta({
        title: 'Baking Converter: Cups to Grams & Recipe Scaler Tool',
        description:
          "Convert baking recipes from cups to grams, scale batch sizes, adjust oven temperatures, resize cake pans, and compute baker's percentages accurately.",
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: '/',
        breadcrumbs: [homeCrumb],
        faqs: HOME_FAQS,
        webAppName: 'BakingConverter',
      });
    } else if (route.page === 'recipe-converter') {
      applySeoMeta({
        title: 'Paste-a-Recipe Converter: Cups to Grams & Batch Scaler',
        description:
          'Paste any baking recipe to convert cups, fractions, and regional terms like maida or desi ghee into grams and ounces with 0.5x to 3x batch scaling.',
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
        title: 'Cups to Grams Conversion Hub: 47 Baking Ingredients',
        description:
          'Look up accurate US cups to grams and ounces for 47 baking ingredients including flour, sugar, butter, ghee, cocoa, honey, and common substitutes.',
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
      const ing = INGREDIENTS.find((i) => i.slug === route.ingredientSlug) || INGREDIENTS[0];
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
    } else if (route.page === 'oven-temp') {
      applySeoMeta({
        title: 'Oven Temperature Converter: °C, °F, Gas Mark & Fan',
        description:
          'Convert oven temperatures between Celsius, Fahrenheit, UK Gas Mark, and convection fan settings (−20°C rule) with a complete 120°C to 260°C baking chart.',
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
    } else if (route.page === 'pan-converter') {
      applySeoMeta({
        title: 'Cake Pan Size Converter & Batter Scaler Calculator',
        description:
          'Calculate exact batter scaling factors by area or volume between round, square, rectangular, loaf, pie, muffin, and Bundt baking pans with bake times.',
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
    } else if (route.page === 'bakers-percentage') {
      applySeoMeta({
        title: "Baker's Percentage & Hydration Calculator (Flour 100%)",
        description:
          "Scale sourdough, bread, and pizza formulas with 100% flour baker's percentages. Calculate hydration %, salt, yeast, starter, and total dough weight.",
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
      applySeoMeta({
        title: trustTitles[route.page] || 'BakingConverter Kitchen Utilities',
        description: trustDesc[route.page] || 'Static baking conversion utilities.',
        canonicalPath: route.canonicalPath,
        locale: route.locale,
        altPathWithoutLocale: route.pathWithoutLocale,
        breadcrumbs: [
          homeCrumb,
          { name: route.page, path: buildLocalePath(route.locale, route.pathWithoutLocale) },
        ],
        webAppName: 'BakingConverter',
      });
    }
  }, [route, t]);

  return (
    <Layout
      locale={route.locale}
      t={t}
      currentPage={route.page}
      pathWithoutLocale={route.pathWithoutLocale}
      suggestionLocale={suggestionLocale}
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
      {route.page === 'oven-temp' && (
        <OvenTempPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'pan-converter' && (
        <PanConverterPage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {route.page === 'bakers-percentage' && (
        <BakersPercentagePage locale={route.locale} t={t} onNavigate={navigate} />
      )}
      {(route.page === 'about' ||
        route.page === 'contact' ||
        route.page === 'methodology' ||
        route.page === 'privacy' ||
        route.page === 'terms') && (
        <TrustPage kind={route.page} locale={route.locale} t={t} onNavigate={navigate} />
      )}
    </Layout>
  );
}
