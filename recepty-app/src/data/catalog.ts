import { Ingredient, Recipe } from '../types/models';
import rawIngredients from './ingredients.json';
import rawRecipes from './recipes.json';

export const INGREDIENTS: Ingredient[] = rawIngredients as Ingredient[];
export const RECIPES: Recipe[] = rawRecipes as Recipe[];

export const INGREDIENTS_MAP: Record<string, Ingredient> = Object.fromEntries(
  INGREDIENTS.map((item) => [item.id, item])
);

export const RECIPES_MAP: Record<string, Recipe> = Object.fromEntries(
  RECIPES.map((recipe) => [recipe.id, recipe])
);
