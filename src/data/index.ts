import ingredientsJson from './ingredients.json';
import pansJson from './pans.json';
import programmaticJson from './programmaticConfig.json';
import substitutionsJson from './substitutions.json';
import type { BakingPan, Ingredient, SubstitutionEntry } from '../types/baking';

export interface CupQuantityOption {
  slug: string;
  label: string;
  value: number;
}

export interface OvenPairConfig {
  slug: string;
  fromScale: 'C' | 'F' | 'Gas';
  fromValue: string;
  toScale: 'C' | 'F';
  c: number;
  f: number;
  fanC: number;
  gas: string;
  label: string;
}

export interface PanComparisonConfig {
  slug: string;
  fromId: string;
  toId: string;
  label: string;
}

export interface ProgrammaticConfig {
  cupQuantities: CupQuantityOption[];
  gramQuantities: number[];
  topVolumeIngredients: string[];
  topReverseIngredients: string[];
  ovenPairs: OvenPairConfig[];
  panComparisons: PanComparisonConfig[];
}

export const INGREDIENTS = ingredientsJson as unknown as Ingredient[];
export const PANS = pansJson as unknown as BakingPan[];
export const PROGRAMMATIC_CONFIG = programmaticJson as ProgrammaticConfig;
export const SUBSTITUTIONS = substitutionsJson as unknown as SubstitutionEntry[];

export function findIngredient(slug: string): Ingredient | undefined {
  return INGREDIENTS.find((i) => i.slug === slug);
}

export function findPan(id: string): BakingPan | undefined {
  return PANS.find((p) => p.id === id);
}
