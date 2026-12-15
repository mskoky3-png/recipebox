export type AisleCategory =
  | 'zelenina'
  | 'maso'
  | 'mlecne'
  | 'pecivo'
  | 'trvanlive'
  | 'koreni'
  | 'ostatni';

export const AISLE_ORDER: AisleCategory[] = [
  'zelenina',
  'pecivo',
  'maso',
  'mlecne',
  'trvanlive',
  'koreni',
  'ostatni',
];

export const AISLE_LABELS: Record<AisleCategory, string> = {
  zelenina: 'Ovoce a zelenina',
  pecivo: 'Pečivo',
  maso: 'Maso a uzeniny',
  mlecne: 'Mléčné a chlazené',
  trvanlive: 'Trvanlivé potraviny',
  koreni: 'Koření a dochucovadla',
  ostatni: 'Ostatní',
};

export type Unit = 'g' | 'ml' | 'ks';

export type MealType = 'snidane' | 'obed' | 'vecere' | 'svacina';

export interface Ingredient {
  id: string;
  name: string;
  aisle: AisleCategory;
  unit: Unit;
  pricePerUnit: number;
  isPantryStaple: boolean;
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number;
  note?: string;
}

export interface Recipe {
  id: string;
  title: string;
  mealTypes: MealType[];
  tags: string[];
  prepTimeMinutes: number;
  defaultServings: number;
  imageKey: string;
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface PlanEntry {
  recipeId: string;
  servings: number;
}

export interface ManualShoppingItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface AggregatedShoppingItem {
  ingredientId: string;
  name: string;
  aisle: AisleCategory;
  unit: Unit;
  totalAmount: number;
  formattedAmount: string;
  estimatedPrice: number;
  isPantryStaple: boolean;
  checked: boolean;
  fromRecipes: string[];
}
