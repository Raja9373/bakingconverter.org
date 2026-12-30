import ingredientsJson from './ingredients.json';
import pansJson from './pans.json';
import type { BakingPan, Ingredient } from '../types/baking';

export const INGREDIENTS = ingredientsJson as unknown as Ingredient[];
export const PANS = pansJson as unknown as BakingPan[];
