import type { BakingPan, Ingredient } from '../types/baking';

export const US_CUP_ML = 236.588;
export const TBSP_PER_CUP = 16;
export const TSP_PER_CUP = 48;
export const GRAMS_PER_OZ = 28.3495;
export const GRAMS_PER_LB = 453.592;

export type VolumeUnit = 'cup' | 'tbsp' | 'tsp' | 'ml' | 'l' | 'fl_oz';
export type WeightUnit = 'g' | 'kg' | 'oz' | 'lb';
export type MeasureUnit = VolumeUnit | WeightUnit;

export function unitToCupFraction(unit: VolumeUnit): number {
  switch (unit) {
    case 'cup':
      return 1;
    case 'tbsp':
      return 1 / TBSP_PER_CUP;
    case 'tsp':
      return 1 / TSP_PER_CUP;
    case 'ml':
      return 1 / US_CUP_ML;
    case 'l':
      return 1000 / US_CUP_ML;
    case 'fl_oz':
      return 1 / 8;
  }
}

export function convertIngredientMeasure(
  amount: number,
  fromUnit: MeasureUnit,
  ingredient: Ingredient,
  modifierKey = 'standard'
): { grams: number; ounces: number; pounds: number; cups: number; tbsp: number; tsp: number; ml: number } {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const multiplier = ingredient.modifiers[modifierKey] ?? ingredient.modifiers.standard ?? 1;
  const effectiveGramsPerCup = ingredient.gramsPerCup * multiplier;

  let grams = 0;
  if (fromUnit === 'g') {
    grams = safeAmount;
  } else if (fromUnit === 'kg') {
    grams = safeAmount * 1000;
  } else if (fromUnit === 'oz') {
    grams = safeAmount * GRAMS_PER_OZ;
  } else if (fromUnit === 'lb') {
    grams = safeAmount * GRAMS_PER_LB;
  } else {
    grams = safeAmount * unitToCupFraction(fromUnit) * effectiveGramsPerCup;
  }

  const cups = effectiveGramsPerCup > 0 ? grams / effectiveGramsPerCup : 0;
  return {
    grams,
    ounces: grams / GRAMS_PER_OZ,
    pounds: grams / GRAMS_PER_LB,
    cups,
    tbsp: cups * TBSP_PER_CUP,
    tsp: cups * TSP_PER_CUP,
    ml: cups * US_CUP_ML,
  };
}

/** Always format numbers with Western digits 0-9 (even in Arabic RTL locale) */
export function formatNumber(val: number, decimals = 1): string {
  if (!Number.isFinite(val)) return '0';
  const rounded = Number(val.toFixed(decimals));
  return new Intl.NumberFormat('en-US', {
    numberingSystem: 'latn',
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(rounded);
}

export function formatGrams(val: number): string {
  if (!Number.isFinite(val)) return '0 g';
  if (val >= 100) return `${formatNumber(Math.round(val), 0)} g`;
  if (val >= 10) return `${formatNumber(val, 0)} g`;
  return `${formatNumber(val, 1)} g`;
}

export function formatOunces(val: number): string {
  if (!Number.isFinite(val)) return '0 oz';
  return `${formatNumber(val, val >= 10 ? 1 : 2)} oz`;
}

export function formatFraction(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '0';
  const whole = Math.floor(val);
  const rem = val - whole;
  const fractions: Array<[number, string]> = [
    [0, ''],
    [0.125, '1/8'],
    [0.25, '1/4'],
    [0.333, '1/3'],
    [0.5, '1/2'],
    [0.667, '2/3'],
    [0.75, '3/4'],
    [0.875, '7/8'],
    [1, '1'],
  ];

  let best = fractions[0];
  let bestDiff = Math.abs(rem - best[0]);
  for (const frac of fractions) {
    const diff = Math.abs(rem - frac[0]);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = frac;
    }
  }

  if (bestDiff > 0.055) {
    return formatNumber(val, 2);
  }
  if (best[0] === 1) {
    return `${whole + 1}`;
  }
  if (whole === 0) {
    return best[1] || '0';
  }
  return best[1] ? `${whole} ${best[1]}` : `${whole}`;
}

/* Oven Temperature Conversions */
export interface OvenTempRow {
  c: number;
  f: number;
  fanC: number;
  fanF: number;
  gas: string;
  label: string;
}

export const OVEN_REFERENCE_CHART: OvenTempRow[] = [
  { c: 120, f: 250, fanC: 100, fanF: 215, gas: '1/2', label: 'Very slow (drying meringues)' },
  { c: 135, f: 275, fanC: 115, fanF: 240, gas: '1', label: 'Very slow (low braising, fruitcake)' },
  { c: 150, f: 300, fanC: 130, fanF: 265, gas: '2', label: 'Slow (pavlovas, rich fruitcakes)' },
  { c: 160, f: 325, fanC: 140, fanF: 285, gas: '3', label: 'Moderately slow (cheesecakes, custard)' },
  { c: 175, f: 350, fanC: 155, fanF: 315, gas: '4', label: 'Moderate (cakes, cookies, banana bread)' },
  { c: 190, f: 375, fanC: 170, fanF: 340, gas: '5', label: 'Moderately hot (pies, biscuits, rolls)' },
  { c: 200, f: 400, fanC: 180, fanF: 355, gas: '6', label: 'Hot (roasting, muffins, puff pastry)' },
  { c: 220, f: 425, fanC: 200, fanF: 390, gas: '7', label: 'Very hot (artisan bread, scones)' },
  { c: 230, f: 450, fanC: 210, fanF: 410, gas: '8', label: 'Very hot (sourdough, flatbreads)' },
  { c: 245, f: 475, fanC: 225, fanF: 435, gas: '9', label: 'Extremely hot (crusty boules, pizza)' },
  { c: 260, f: 500, fanC: 240, fanF: 465, gas: '10', label: 'Maximum bake / hearth pizza' },
];

export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

export function fahrenheitToCelsius(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function celsiusToFanCelsius(c: number): number {
  return c - 20;
}

export function fanCelsiusToCelsius(fanC: number): number {
  return fanC + 20;
}

export function celsiusToGasMark(c: number): string {
  if (c < 115) return '1/4';
  if (c < 128) return '1/2';
  if (c < 142) return '1';
  if (c < 156) return '2';
  if (c < 168) return '3';
  if (c < 182) return '4';
  if (c < 195) return '5';
  if (c < 210) return '6';
  if (c < 225) return '7';
  if (c < 238) return '8';
  if (c < 252) return '9';
  return '10';
}

export function gasMarkToCelsius(gas: string): number {
  const map: Record<string, number> = {
    '1/4': 110,
    '1/2': 120,
    '1': 135,
    '2': 150,
    '3': 160,
    '4': 175,
    '5': 190,
    '6': 200,
    '7': 220,
    '8': 230,
    '9': 245,
    '10': 260,
  };
  return map[gas] ?? 175;
}

/* Pan Scaling */
export interface PanScaleResult {
  areaFactor: number;
  volumeFactor: number;
  activeFactor: number;
  timeGuidance: string;
  tempGuidance: string;
}

export function calculatePanScale(
  fromPan: BakingPan,
  toPan: BakingPan,
  mode: 'area' | 'volume' = 'area'
): PanScaleResult {
  const areaFactor = toPan.surfaceAreaSqIn / fromPan.surfaceAreaSqIn;
  const volumeFactor = toPan.volumeCups / fromPan.volumeCups;
  const activeFactor = mode === 'area' ? areaFactor : volumeFactor;

  let timeGuidance = 'Keep the original baking time and check 2–3 minutes before finish.';
  let tempGuidance = 'Keep the original oven temperature.';

  if (toPan.shape === 'muffin') {
    timeGuidance = 'Individual muffin cavities bake much faster: expect 16–22 minutes total.';
    tempGuidance = 'Keep original temp or raise by +10°C (+20°F) for domed tops.';
  } else if (toPan.shape === 'loaf' && fromPan.shape !== 'loaf') {
    timeGuidance = 'Deep loaf pans take 45–60% longer than flat cake tins. Test center with a skewer.';
    tempGuidance = 'Lower oven temp by 10–15°C (25°F) so the crust does not over-brown before the center sets.';
  } else if (activeFactor >= 1.35) {
    timeGuidance = 'Larger batch needs roughly 15–25% longer if batter depth increases; check every 5 min past original time.';
    tempGuidance = 'If batter is deeper than 2 inches, lower temperature by 10–15°C (25°F).';
  } else if (activeFactor <= 0.75) {
    timeGuidance = 'Smaller pan bakes roughly 15–25% faster. Start testing for doneness 8–10 minutes earlier.';
    tempGuidance = 'Keep original temperature; watch edges closely for early browning.';
  } else if (activeFactor < 0.92) {
    timeGuidance = 'Start checking 4–6 minutes earlier than the original recipe specifies.';
  } else if (activeFactor > 1.08) {
    timeGuidance = 'Expect 4–8 extra minutes of baking time compared to the original pan.';
  }

  return { areaFactor, volumeFactor, activeFactor, timeGuidance, tempGuidance };
}

/* Baker's Percentage */
export function getDoughStyle(hydrationPct: number): string {
  if (hydrationPct < 58) return 'Stiff dough (bagels, pretzels, pasta)';
  if (hydrationPct < 65) return 'Standard sandwich bread & soft rolls';
  if (hydrationPct < 72) return 'Everyday artisan loaf & pizza dough';
  if (hydrationPct < 79) return 'Open-crumb sourdough boule & country loaf';
  return 'High-hydration specialty (ciabatta, focaccia, pan de cristal)';
}
