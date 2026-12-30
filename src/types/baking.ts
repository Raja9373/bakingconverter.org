export type LocaleCode =
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'it'
  | 'hi'
  | 'ja'
  | 'ko'
  | 'ar'
  | 'id'
  | 'tr';

export type IngredientCategory =
  | 'flours'
  | 'sugars'
  | 'fats'
  | 'dairy'
  | 'leaveners'
  | 'chocolate'
  | 'nuts'
  | 'syrups'
  | 'grains';

export interface IngredientSubstitute {
  slug?: string;
  name: string;
  ratio: string;
  note: string;
}

export interface Ingredient {
  id?: string;
  slug: string;
  name: string;
  displayName?: string;
  category: IngredientCategory;
  gramsPerCup: number;
  standardMethod: string;
  modifiers: Record<string, number>;
  aliases: string[];
  scoopVsSiftNote: string;
  densityNotes: string;
  substitutes: IngredientSubstitute[];
  trending?: boolean;
}

export type PanShape = 'round' | 'square' | 'rectangular' | 'loaf' | 'bundt' | 'pie' | 'muffin';

export interface BakingPan {
  id: string;
  name: string;
  shortName: string;
  shape: PanShape;
  dimensionsLabel: string;
  metricLabel: string;
  surfaceAreaSqIn: number;
  volumeCups: number;
  depthIn: number;
  diameterIn?: number;
  lengthIn?: number;
  widthIn?: number;
  defaultBakeNote: string;
}

export interface ParsedRecipeLine {
  id: string;
  raw: string;
  isHeader: boolean;
  isEmpty: boolean;
  matched: boolean;
  quantity: number | null;
  quantityEnd: number | null;
  unit: string | null;
  normalizedUnit: string | null;
  modifier: string | null;
  modifierMultiplier: number;
  ingredient: Ingredient | null;
  matchedAlias: string | null;
  ingredientText: string;
  notes: string;
  grams: number | null;
  ounces: number | null;
  milliliters: number | null;
  displayQuantity: string;
  isApproximate: boolean;
}

export interface LocaleDictionary {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  brand: string;
  tagline: string;
  nav: {
    recipeConverter: string;
    cupsToGrams: string;
    ovenTemp: string;
    panConverter: string;
    bakersPercent: string;
    highAltitude?: string;
    substitutions?: string;
    sourdough?: string;
    eggConverter?: string;
    panVolume?: string;
  };
  common: {
    home: string;
    quickAnswer: string;
    faqHeading: string;
    copy: string;
    copied: string;
    print: string;
    reset: string;
    search: string;
    all: string;
    convert: string;
    grams: string;
    ounces: string;
    pounds: string;
    cups: string;
    tablespoons: string;
    teaspoons: string;
    milliliters: string;
    language: string;
    searchLanguage: string;
    switchSuggestion: string;
    switchTo: string;
    dismiss: string;
    adLabel: string;
    ingredientsCount: string;
    trendingTitle: string;
    trendingSubtitle: string;
    viewAllIngredients: string;
    popularTools: string;
    backToHub: string;
    methodologyLink: string;
    about: string;
    contact: string;
    methodology: string;
    privacy: string;
    terms: string;
    footerNote: string;
  };
  categories: Record<IngredientCategory, string>;
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    quickLookupPlaceholder: string;
    quickLookupEmpty: string;
    toolsHeading: string;
    toolsSubheading: string;
    toolCards: {
      recipe: { title: string; desc: string };
      cups: { title: string; desc: string };
      oven: { title: string; desc: string };
      pan: { title: string; desc: string };
      bakers: { title: string; desc: string };
    };
    whyWeighHeading: string;
    whyWeighBody: string;
    browseByCategory: string;
  };
  recipeConverter: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    outputLabel: string;
    batchScaler: string;
    kitchenMode: string;
    exitKitchenMode: string;
    copyCleanRecipe: string;
    printRecipeCard: string;
    loadSample: string;
    clear: string;
    samples: {
      cookies: string;
      sourdough: string;
      sponge: string;
      bananaBread: string;
    };
    detectedModifier: string;
    unmatchedNote: string;
    totalWeight: string;
    matchedIngredients: string;
    emptyState: string;
    colOriginal: string;
    colScaled: string;
    colMetric: string;
    colImperial: string;
    colNotes: string;
  };
  ingredientPage: {
    hubTitle: string;
    hubSubtitle: string;
    searchPlaceholder: string;
    converterHeading: string;
    amountLabel: string;
    unitLabel: string;
    methodLabel: string;
    tableHeading: string;
    tableSubtitle: string;
    colVolume: string;
    colGrams: string;
    colOunces: string;
    colMl: string;
    techniqueHeading: string;
    substitutesHeading: string;
    aliasesLabel: string;
    relatedHeading: string;
    standardMethodLabel: string;
  };
  ovenPage: {
    title: string;
    subtitle: string;
    celsiusLabel: string;
    fahrenheitLabel: string;
    gasMarkLabel: string;
    fanCelsiusLabel: string;
    fanFahrenheitLabel: string;
    fanRuleNote: string;
    chartHeading: string;
    colConventionalC: string;
    colFahrenheit: string;
    colFanC: string;
    colGasMark: string;
    colDescription: string;
  };
  panPage: {
    title: string;
    subtitle: string;
    originalPan: string;
    newPan: string;
    scaleMode: string;
    byArea: string;
    byVolume: string;
    scaleFactor: string;
    bakeTimeGuidance: string;
    tempGuidance: string;
    areaLabel: string;
    volumeLabel: string;
    depthLabel: string;
    comparisonVisual: string;
    referenceTableHeading: string;
    quickRecipeScaler: string;
    quickRecipeHint: string;
  };
  bakersPage: {
    title: string;
    subtitle: string;
    totalFlourLabel: string;
    scaleModeLabel: string;
    modeByFlour: string;
    modeByDough: string;
    targetDoughLabel: string;
    loafCountLabel: string;
    loafWeightLabel: string;
    hydrationLabel: string;
    totalDoughLabel: string;
    totalPercentLabel: string;
    colIngredient: string;
    colPercent: string;
    colWeight: string;
    addIngredient: string;
    customNamePlaceholder: string;
    remove: string;
    presetsLabel: string;
    doughStyleLabel: string;
  };
  trustPages: {
    aboutTitle: string;
    contactTitle: string;
    methodologyTitle: string;
    privacyTitle: string;
    termsTitle: string;
  };
  modifiers: Record<string, string>;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SubstitutionOption {
  name: string;
  slug?: string;
  ratio: string;
  bestFor: string;
  impactNote: string;
  tags: string[];
}

export interface SubstitutionEntry {
  id: string;
  ingredient: string;
  ingredientSlug?: string;
  options: SubstitutionOption[];
}
