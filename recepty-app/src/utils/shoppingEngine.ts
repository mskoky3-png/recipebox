import {
    AggregatedShoppingItem,
    AISLE_LABELS,
    AISLE_ORDER,
    AisleCategory,
    Ingredient,
    PlanEntry,
    Recipe,
    Unit,
} from '../types/models';

export function formatAmount(amount: number, unit: Unit): string {
  if (unit === 'g') {
    if (amount >= 1000) {
      const kg = Number((amount / 1000).toFixed(2));
      return `${kg.toString().replace('.', ',')} kg`;
    }
    const rounded = Math.max(5, Math.round(amount / 5) * 5);
    return `${rounded} g`;
  }

  if (unit === 'ml') {
    if (amount >= 1000) {
      const liters = Number((amount / 1000).toFixed(2));
      return `${liters.toString().replace('.', ',')} l`;
    }
    const rounded = Math.max(10, Math.round(amount / 10) * 10);
    return `${rounded} ml`;
  }

  const roundedPieces = Math.max(0.5, Math.round(amount * 2) / 2);
  return `${roundedPieces.toString().replace('.', ',')} ks`;
}

export function calculateRecipeCost(
  recipe: Recipe,
  ingredientsMap: Record<string, Ingredient>,
  targetServings?: number
): number {
  const servings = targetServings ?? recipe.defaultServings;
  const ratio = servings / recipe.defaultServings;

  const total = recipe.ingredients.reduce((sum, item) => {
    const ingredient = ingredientsMap[item.ingredientId];
    if (!ingredient) return sum;
    return sum + item.amount * ratio * ingredient.pricePerUnit;
  }, 0);

  return Math.round(total);
}

export interface AisleSection {
  aisle: AisleCategory;
  title: string;
  items: AggregatedShoppingItem[];
}

export interface ShoppingSummary {
  sections: AisleSection[];
  pantryStaples: AggregatedShoppingItem[];
  totalEstimatedCost: number;
  uncheckedCount: number;
}

export function buildShoppingSummary(
  plan: PlanEntry[],
  recipesMap: Record<string, Recipe>,
  ingredientsMap: Record<string, Ingredient>,
  checkedIngredientIds: string[]
): ShoppingSummary {
  const grouped: Record<
    string,
    {
      ingredient: Ingredient;
      totalAmount: number;
      fromRecipes: Set<string>;
    }
  > = {};

  for (const entry of plan) {
    const recipe = recipesMap[entry.recipeId];
    if (!recipe) continue;

    const ratio = entry.servings / recipe.defaultServings;

    for (const item of recipe.ingredients) {
      const ingredient = ingredientsMap[item.ingredientId];
      if (!ingredient) continue;

      if (!grouped[ingredient.id]) {
        grouped[ingredient.id] = {
          ingredient,
          totalAmount: 0,
          fromRecipes: new Set<string>(),
        };
      }

      grouped[ingredient.id].totalAmount += item.amount * ratio;
      grouped[ingredient.id].fromRecipes.add(recipe.title);
    }
  }

  const allItems: AggregatedShoppingItem[] = Object.values(grouped).map(
    ({ ingredient, totalAmount, fromRecipes }) => ({
      ingredientId: ingredient.id,
      name: ingredient.name,
      aisle: ingredient.aisle,
      unit: ingredient.unit,
      totalAmount,
      formattedAmount: formatAmount(totalAmount, ingredient.unit),
      estimatedPrice: Math.round(totalAmount * ingredient.pricePerUnit),
      isPantryStaple: ingredient.isPantryStaple,
      checked: checkedIngredientIds.includes(ingredient.id),
      fromRecipes: Array.from(fromRecipes),
    })
  );

  const regularItems = allItems.filter((item) => !item.isPantryStaple);
  const pantryStaples = allItems
    .filter((item) => item.isPantryStaple)
    .sort((a, b) => a.name.localeCompare(b.name, 'cs'));

  const sections: AisleSection[] = AISLE_ORDER.map((aisle) => {
    const items = regularItems
      .filter((item) => item.aisle === aisle)
      .sort((a, b) => a.name.localeCompare(b.name, 'cs'));

    return {
      aisle,
      title: AISLE_LABELS[aisle],
      items,
    };
  }).filter((section) => section.items.length > 0);

  const totalEstimatedCost = regularItems.reduce(
    (sum, item) => sum + item.estimatedPrice,
    0
  );

  const uncheckedCount = regularItems.filter((item) => !item.checked).length;

  return {
    sections,
    pantryStaples,
    totalEstimatedCost,
    uncheckedCount,
  };
}
