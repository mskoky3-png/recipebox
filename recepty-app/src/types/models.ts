export type Aisle =
  | 'zelenina'
  | 'maso'
  | 'mlecne'
  | 'pecivo'
  | 'trvanlive'
  | 'koreni';

export type Unit = 'g' | 'ml' | 'ks';

export type MealType = 'snidane' | 'obed' | 'vecere' | 'svacina';

export interface Ingredient {
  id: string;
  name: string;
  aisle: Aisle;
  unit: Unit;
  pricePerUnit: number;
  isPantryStaple: boolean;
  /** Velikost běžného balení v obchodě (např. 250 u másla). Bez hodnoty = vážené / kusové zboží. */
  packageSize?: number;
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

export interface ManualItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface ShoppingItem {
  ingredientId: string;
  name: string;
  aisle: Aisle;
  unit: Unit;
  /** Reálně spotřebované množství podle receptů */
  totalAmount: number;
  formattedAmount: string;
  /** Množství k nákupu v obchodě (zaokrouhlené nahoru po celých baleních) */
  packageSize?: number;
  packagesCount?: number;
  buyAmount: number;
  formattedBuyAmount: string;
  /** Cena spotřebovaného množství */
  neededPrice: number;
  /** Reálná cena na pokladně (po baleních) */
  estimatedPrice: number;
  fromRecipes: string[];
  checked: boolean;
  isPantryStaple: boolean;
  ownedAtHome: boolean;
}

export interface ShoppingSection {
  aisle: Aisle;
  title: string;
  items: ShoppingItem[];
}

export interface ShoppingSummary {
  sections: ShoppingSection[];
  ownedItems: ShoppingItem[];
  pantryStaples: ShoppingItem[];
  /** Reálný odhad na pokladně (bez spíže a bez věcí označených „Mám doma“) */
  totalEstimatedCost: number;
  /** Čistá hodnota spotřebovaných surovin v naplánovaných porcích */
  totalConsumptionCost: number;
  /** Kolik Kč na pokladně ušetřily položky označené „Mám doma“ */
  savedByOwnedCost: number;
  uncheckedCount: number;
}
