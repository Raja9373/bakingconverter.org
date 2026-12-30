import { INGREDIENTS } from '../data';
import type { Ingredient, ParsedRecipeLine } from '../types/baking';
import {
  formatFraction,
  GRAMS_PER_LB,
  GRAMS_PER_OZ,
  TBSP_PER_CUP,
  TSP_PER_CUP,
  US_CUP_ML,
} from './conversions';

const UNICODE_FRACTIONS: Record<string, string> = {
  '½': ' 1/2 ',
  '⅓': ' 1/3 ',
  '⅔': ' 2/3 ',
  '¼': ' 1/4 ',
  '¾': ' 3/4 ',
  '⅕': ' 1/5 ',
  '⅖': ' 2/5 ',
  '⅗': ' 3/5 ',
  '⅘': ' 4/5 ',
  '⅙': ' 1/6 ',
  '⅚': ' 5/6 ',
  '⅛': ' 1/8 ',
  '⅜': ' 3/8 ',
  '⅝': ' 5/8 ',
  '⅞': ' 7/8 ',
};

const UNIT_ALIASES: Record<string, string> = {
  cup: 'cup',
  cups: 'cup',
  c: 'cup',
  'c.': 'cup',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tbsp: 'tbsp',
  'tbsp.': 'tbsp',
  tbs: 'tbsp',
  tb: 'tbsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tsp: 'tsp',
  'tsp.': 'tsp',
  ts: 'tsp',
  gram: 'g',
  grams: 'g',
  g: 'g',
  'g.': 'g',
  gm: 'g',
  gms: 'g',
  kilogram: 'kg',
  kilograms: 'kg',
  kg: 'kg',
  'kg.': 'kg',
  ounce: 'oz',
  ounces: 'oz',
  oz: 'oz',
  'oz.': 'oz',
  pound: 'lb',
  pounds: 'lb',
  lb: 'lb',
  lbs: 'lb',
  'lb.': 'lb',
  milliliter: 'ml',
  milliliters: 'ml',
  millilitre: 'ml',
  millilitres: 'ml',
  ml: 'ml',
  'ml.': 'ml',
  liter: 'l',
  liters: 'l',
  litre: 'l',
  litres: 'l',
  l: 'l',
  stick: 'stick',
  sticks: 'stick',
  pinch: 'pinch',
  pinches: 'pinch',
  dash: 'dash',
  'fl oz': 'fl_oz',
  'fluid ounce': 'fl_oz',
  'fluid ounces': 'fl_oz',
};

const MODIFIER_PATTERNS: Array<{ key: string; regex: RegExp }> = [
  { key: 'firmly packed', regex: /\bfirmly\s+packed\b/i },
  { key: 'lightly packed', regex: /\blightly\s+packed\b/i },
  { key: 'packed', regex: /\bpacked\b/i },
  { key: 'sifted', regex: /\bsifted\b/i },
  { key: 'unsifted', regex: /\bunsifted\b/i },
  { key: 'scooped', regex: /\bscooped\b/i },
  { key: 'spooned', regex: /\b(spooned(\s*(and|&)\s*level(ed)?)?|spoon\s*(and|&)\s*level)\b/i },
  { key: 'melted', regex: /\bmelted\b/i },
  { key: 'softened', regex: /\bsoftened\b/i },
  { key: 'whipped', regex: /\bwhipped\b/i },
  { key: 'heaping', regex: /\b(heaping|heaped)\b/i },
  { key: 'chopped', regex: /\b(finely\s+)?chopped\b/i },
  { key: 'sliced', regex: /\b(sliced|flaked)\b/i },
  { key: 'slivered', regex: /\bslivered\b/i },
  { key: 'whole', regex: /\b(whole|halves)\b/i },
  { key: 'ground', regex: /\bground\b/i },
  { key: 'kosher', regex: /\bkosher\b/i },
  { key: 'coarse', regex: /\bcoarse\b/i },
  { key: 'flaky', regex: /\bflaky\b/i },
  { key: 'warm', regex: /\b(warm|lukewarm)\b/i },
  { key: 'cold', regex: /\b(cold|chilled|ice)\b/i },
];

// Pre-build lookup entries sorted longest-first for accurate greedy matching
interface MatchCandidate {
  term: string;
  ingredient: Ingredient;
}

const MATCH_CANDIDATES: MatchCandidate[] = [];
for (const ing of INGREDIENTS) {
  MATCH_CANDIDATES.push({ term: ing.name.toLowerCase(), ingredient: ing });
  // Also match name without parentheticals e.g. "Ghee" from "Ghee (Clarified Butter)"
  const stripped = ing.name.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
  if (stripped && stripped !== ing.name.toLowerCase()) {
    MATCH_CANDIDATES.push({ term: stripped, ingredient: ing });
  }
  for (const alias of ing.aliases) {
    MATCH_CANDIDATES.push({ term: alias.toLowerCase(), ingredient: ing });
  }
}
MATCH_CANDIDATES.sort((a, b) => b.term.length - a.term.length);

function normalizeUnicodeFractions(input: string): string {
  let out = input;
  for (const [uni, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    out = out.replaceAll(uni, ascii);
  }
  // Convert en-dash/em-dash/to into hyphen when between numbers
  out = out.replace(/(\d)\s*[–—]\s*(\d)/g, '$1-$2');
  out = out.replace(/(\d)\s+to\s+(\d)/gi, '$1-$2');
  return out.replace(/\s+/g, ' ').trim();
}

function parseSingleNumber(token: string): number | null {
  const clean = token.trim();
  // Mixed fraction: "1 1/2"
  const mixed = clean.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const d = Number(mixed[3]);
    return d !== 0 ? Number(mixed[1]) + Number(mixed[2]) / d : null;
  }
  // Simple fraction: "3/4"
  const frac = clean.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const d = Number(frac[2]);
    return d !== 0 ? Number(frac[1]) / d : null;
  }
  // Decimal or integer
  const dec = Number(clean);
  if (Number.isFinite(dec)) return dec;
  return null;
}

function extractLeadingQuantity(text: string): {
  quantity: number | null;
  quantityEnd: number | null;
  rest: string;
} {
  // Check range first: e.g. "1 1/2 - 2" or "1-2" or "0.5-1"
  const rangeRegex =
    /^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d+(?:\.\d+)?))\s*-\s*((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d+(?:\.\d+)?))\s*/;
  const rangeMatch = text.match(rangeRegex);
  if (rangeMatch) {
    const q1 = parseSingleNumber(rangeMatch[1]);
    const q2 = parseSingleNumber(rangeMatch[2]);
    if (q1 !== null && q2 !== null) {
      return {
        quantity: q1,
        quantityEnd: q2,
        rest: text.slice(rangeMatch[0].length),
      };
    }
  }

  // Single mixed fraction, fraction, or decimal
  const singleRegex = /^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d+(?:\.\d+)?))\s*/;
  const singleMatch = text.match(singleRegex);
  if (singleMatch) {
    const q = parseSingleNumber(singleMatch[1]);
    if (q !== null) {
      return {
        quantity: q,
        quantityEnd: null,
        rest: text.slice(singleMatch[0].length),
      };
    }
  }

  return { quantity: null, quantityEnd: null, rest: text };
}

function extractUnit(text: string): {
  rawUnit: string | null;
  normalizedUnit: string | null;
  rest: string;
} {
  // Handle multi-word units first ("fl oz", "fluid ounces")
  const multiMatch = text.match(/^(fl\.?\s*oz\.?|fluid\s+ounces?)\b\s*(?:of\s+)?/i);
  if (multiMatch) {
    return { rawUnit: multiMatch[1], normalizedUnit: 'fl_oz', rest: text.slice(multiMatch[0].length) };
  }

  // Handle single-word unit (note case-sensitive distinction for T vs t is tricky, use word boundary)
  const wordMatch = text.match(/^([A-Za-z]+\.?)\b\s*(?:of\s+)?/);
  if (wordMatch) {
    const token = wordMatch[1];
    // Capital T alone = tbsp, lowercase t alone = tsp
    if (token === 'T' || token === 'T.') {
      return { rawUnit: token, normalizedUnit: 'tbsp', rest: text.slice(wordMatch[0].length) };
    }
    if (token === 't' || token === 't.') {
      return { rawUnit: token, normalizedUnit: 'tsp', rest: text.slice(wordMatch[0].length) };
    }
    const lower = token.toLowerCase();
    const mapped = UNIT_ALIASES[lower];
    if (mapped) {
      return { rawUnit: token, normalizedUnit: mapped, rest: text.slice(wordMatch[0].length) };
    }
  }

  return { rawUnit: null, normalizedUnit: null, rest: text };
}

function detectModifier(text: string, ingredient: Ingredient | null): {
  modifier: string | null;
  multiplier: number;
} {
  for (const pat of MODIFIER_PATTERNS) {
    if (pat.regex.test(text)) {
      const mult = ingredient?.modifiers[pat.key];
      if (mult !== undefined) {
        return { modifier: pat.key, multiplier: mult };
      }
      // Still note the detected state even if default multiplier applies
      return { modifier: pat.key, multiplier: 1.0 };
    }
  }
  return { modifier: null, multiplier: 1.0 };
}

function matchIngredient(text: string): { ingredient: Ingredient | null; alias: string | null } {
  const haystack = text
    .toLowerCase()
    .replace(/[,;:()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const cand of MATCH_CANDIDATES) {
    const escaped = cand.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`);
    if (re.test(haystack)) {
      return { ingredient: cand.ingredient, alias: cand.term };
    }
  }

  return { ingredient: null, alias: null };
}

export function parseRecipeText(rawText: string, scaleFactor = 1): ParsedRecipeLine[] {
  const lines = rawText.split(/\r?\n/);
  return lines.map((line, index) => parseRecipeLine(line, index, scaleFactor));
}

export function parseRecipeLine(rawLine: string, index: number, scaleFactor = 1): ParsedRecipeLine {
  const trimmed = rawLine.trim();
  const id = `line-${index}`;

  if (!trimmed) {
    return {
      id,
      raw: rawLine,
      isHeader: false,
      isEmpty: true,
      matched: false,
      quantity: null,
      quantityEnd: null,
      unit: null,
      normalizedUnit: null,
      modifier: null,
      modifierMultiplier: 1,
      ingredient: null,
      matchedAlias: null,
      ingredientText: '',
      notes: '',
      grams: null,
      ounces: null,
      milliliters: null,
      displayQuantity: '',
      isApproximate: false,
    };
  }

  // Detect section headings like "For the Frosting:" or "## Wet Ingredients"
  const isHeading =
    trimmed.endsWith(':') && !/\d/.test(trimmed.slice(0, 6)) && trimmed.length < 60;
  if (isHeading || /^#{1,4}\s+/.test(trimmed)) {
    return {
      id,
      raw: rawLine,
      isHeader: true,
      isEmpty: false,
      matched: false,
      quantity: null,
      quantityEnd: null,
      unit: null,
      normalizedUnit: null,
      modifier: null,
      modifierMultiplier: 1,
      ingredient: null,
      matchedAlias: null,
      ingredientText: trimmed.replace(/^#{1,4}\s+/, '').replace(/:$/, ''),
      notes: '',
      grams: null,
      ounces: null,
      milliliters: null,
      displayQuantity: '',
      isApproximate: false,
    };
  }

  // Strip leading bullet markers or numbered list prefixes like "1. "
  const cleaned = trimmed
    .replace(/^[-*•·▪︎‣]\s+/, '')
    .replace(/^\d+[.)]\s+(?=\d|[¼½¾⅓⅔⅛])/, '');

  const normalized = normalizeUnicodeFractions(cleaned);
  const { quantity, quantityEnd, rest: afterQty } = extractLeadingQuantity(normalized);
  const { rawUnit, normalizedUnit, rest: afterUnit } = extractUnit(afterQty);

  // Split optional comma notes e.g., "1 cup flour, sifted"
  const commaParts = afterUnit.split(',');
  const mainIngredientText = commaParts[0]?.trim() ?? afterUnit.trim();
  const extraNotes = commaParts.slice(1).join(',').trim();

  const { ingredient, alias } = matchIngredient(afterUnit);
  const { modifier, multiplier } = detectModifier(afterUnit, ingredient);

  const scaledQty = quantity !== null ? quantity * scaleFactor : null;
  const scaledEnd = quantityEnd !== null ? quantityEnd * scaleFactor : null;

  // Use midpoint if range is given for approximate weight display
  const effectiveQty =
    scaledQty !== null
      ? scaledEnd !== null
        ? (scaledQty + scaledEnd) / 2
        : scaledQty
      : null;

  let grams: number | null = null;
  let milliliters: number | null = null;

  if (effectiveQty !== null && normalizedUnit) {
    if (normalizedUnit === 'g') {
      grams = effectiveQty;
    } else if (normalizedUnit === 'kg') {
      grams = effectiveQty * 1000;
    } else if (normalizedUnit === 'oz') {
      grams = effectiveQty * GRAMS_PER_OZ;
    } else if (normalizedUnit === 'lb') {
      grams = effectiveQty * GRAMS_PER_LB;
    } else if (normalizedUnit === 'stick') {
      // 1 US stick butter = 113.5g = 1/2 cup
      grams = effectiveQty * 113.5;
      milliliters = effectiveQty * (US_CUP_ML / 2);
    } else if (normalizedUnit === 'pinch') {
      grams = effectiveQty * 0.36;
    } else if (normalizedUnit === 'dash') {
      grams = effectiveQty * 0.6;
    } else if (normalizedUnit === 'ml') {
      milliliters = effectiveQty;
      if (ingredient) {
        grams = (effectiveQty / US_CUP_ML) * ingredient.gramsPerCup * multiplier;
      }
    } else if (normalizedUnit === 'l') {
      milliliters = effectiveQty * 1000;
      if (ingredient) {
        grams = ((effectiveQty * 1000) / US_CUP_ML) * ingredient.gramsPerCup * multiplier;
      }
    } else if (normalizedUnit === 'fl_oz') {
      milliliters = effectiveQty * (US_CUP_ML / 8);
      if (ingredient) {
        grams = (effectiveQty / 8) * ingredient.gramsPerCup * multiplier;
      }
    } else if (
      normalizedUnit === 'cup' ||
      normalizedUnit === 'tbsp' ||
      normalizedUnit === 'tsp'
    ) {
      const cups =
        normalizedUnit === 'cup'
          ? effectiveQty
          : normalizedUnit === 'tbsp'
            ? effectiveQty / TBSP_PER_CUP
            : effectiveQty / TSP_PER_CUP;
      milliliters = cups * US_CUP_ML;
      if (ingredient) {
        grams = cups * ingredient.gramsPerCup * multiplier;
      }
    }
  }

  let displayQuantity = '';
  if (scaledQty !== null) {
    const startStr = formatFraction(scaledQty);
    const endStr = scaledEnd !== null ? formatFraction(scaledEnd) : null;
    const qtyRange = endStr ? `${startStr}–${endStr}` : startStr;
    displayQuantity = rawUnit ? `${qtyRange} ${rawUnit}` : qtyRange;
  }

  return {
    id,
    raw: rawLine,
    isHeader: false,
    isEmpty: false,
    matched: Boolean(ingredient && grams !== null),
    quantity: scaledQty,
    quantityEnd: scaledEnd,
    unit: rawUnit,
    normalizedUnit,
    modifier,
    modifierMultiplier: multiplier,
    ingredient,
    matchedAlias: alias,
    ingredientText: mainIngredientText || trimmed,
    notes: extraNotes,
    grams,
    ounces: grams !== null ? grams / GRAMS_PER_OZ : null,
    milliliters,
    displayQuantity,
    isApproximate: scaledEnd !== null,
  };
}

export const SAMPLE_RECIPES: Record<'cookies' | 'sourdough' | 'sponge' | 'bananaBread', string> = {
  cookies: `Brown Butter Chocolate Chip Cookies:
- 2 1/4 cups all-purpose flour, spooned
- 1 tsp baking soda
- 1 tsp fine table salt
- 1 cup unsalted butter, softened
- 3/4 cup granulated sugar
- 3/4 cup brown sugar, firmly packed
- 2 large eggs
- 2 tsp vanilla extract
- 2 cups chocolate chips
- 1/2 cup chopped walnuts`,

  sourdough: `Country Sourdough Boule:
- 4 cups bread flour
- 1/2 cup whole wheat flour
- 1 3/4 cups warm water
- 1/3 cup active sourdough starter
- 2 tsp fine sea salt
- 1 tbsp olive oil`,

  sponge: `Classic Tea Sponge Cake:
- 1 1/2 cups maida, sifted
- 1 cup caster sugar
- 1/2 cup desi ghee, softened
- 1 1/2 tsp baking powder
- 1/4 tsp baking soda
- 3/4 cup warm milk
- 1/4 cup greek yogurt
- 2 tbsp cornflour`,

  bananaBread: `Honey Walnut Banana Bread:
- 1 3/4 cups plain flour, sifted
- 1/2 cup light brown sugar, packed
- 1/3 cup honey
- 1/3 cup melted coconut oil
- 1/2 cup buttermilk
- 1 tsp bicarbonate of soda
- 1/2 tsp salt
- 1-2 tbsp cocoa powder
- 3/4 cup chopped walnuts`,
};
