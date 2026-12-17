import {
  Aisle,
  Ingredient,
  PlanEntry,
  Recipe,
  ShoppingItem,
  ShoppingSection,
  ShoppingSummary,
  Unit,
} from '../types/models';

const AISLE_META: { aisle: Aisle; title: string }[] = [
  { aisle: 'zelenina', title: 'Ovoce a zelenina' },
  { aisle: 'pecivo', title: 'Pečivo' },
  { aisle: 'maso', title: 'Maso a ryby' },
  { aisle: 'mlecne', title: 'Mléčné a chlazené' },
  { aisle: 'trvanlive', title: 'Trvanlivé potraviny' },
  { aisle: 'koreni', title: 'Koření a dochucovadla' },
];

export function formatAmount(amount: number, unit: Unit): string {
  if (unit === 'g') {
    if (amount >= 1000) {
      const kg = Number((amount / 1000).toFixed(2));
      return `${String(kg).replace('.', ',')} kg`;
    }
    return `${Math.round(amount)} g`;
  }

  if (unit === 'ml') {
    if (amount >= 1000) {
      const liters = Number((amount / 1000).toFixed(2));
      return `${String(liters).replace('.', ',')} l`;
    }
    return `${Math.round(amount)} ml`;
  }

  const rounded = Math.round(amount * 10) / 10;
  return `${String(rounded).replace('.', ',')} ks`;
}

export function calculateRecipeCost(
  recipe: Recipe,
  ingredientsMap: Record<string, Ingredient>,
  servings = recipe.defaultServings
): number {
  const ratio = servings / recipe.defaultServings;

  const total = recipe.ingredients.reduce((sum, item) => {
    const ingredient = ingredientsMap[item.ingredientId];
    if (!ingredient || ingredient.isPantryStaple) return sum;
    return sum + item.amount * ratio * ingredient.pricePerUnit;
  }, 0);

  return Math.round(total);
}

export function buildShoppingSummary(
  plan: PlanEntry[],
  recipesMap: Record<string, Recipe>,
  ingredientsMap: Record<string, Ingredient>,
  checkedIngredientIds: string[],
  ownedIngredientIds: string[] = []
): ShoppingSummary {
  const aggregated = new Map<
    string,
    { amount: number; fromRecipes: Set<string> }
  >();

  for (const entry of plan) {
    const recipe = recipesMap[entry.recipeId];
    if (!recipe || entry.servings <= 0) continue;

    const ratio = entry.servings / recipe.defaultServings;

    for (const item of recipe.ingredients) {
      const scaledAmount = item.amount * ratio;
      const existing = aggregated.get(item.ingredientId);

      if (existing) {
        existing.amount += scaledAmount;
        existing.fromRecipes.add(recipe.title);
      } else {
        aggregated.set(item.ingredientId, {
          amount: scaledAmount,
          fromRecipes: new Set([recipe.title]),
        });
      }
    }
  }

  const checkedSet = new Set(checkedIngredientIds);
  const ownedSet = new Set(ownedIngredientIds);

  const regularItems: ShoppingItem[] = [];
  const ownedItems: ShoppingItem[] = [];
  const pantryStaples: ShoppingItem[] = [];

  for (const [ingredientId, data] of aggregated.entries()) {
    const ingredient = ingredientsMap[ingredientId];
    if (!ingredient) continue;

    const totalAmount = data.amount;
    const formattedAmount = formatAmount(totalAmount, ingredient.unit);
    const neededPrice = Math.round(totalAmount * ingredient.pricePerUnit);

    const hasPackage =
      !ingredient.isPantryStaple &&
      typeof ingredient.packageSize === 'number' &&
      ingredient.packageSize > 0;

    const packagesCount = hasPackage
      ? Math.ceil(totalAmount / ingredient.packageSize!)
      : undefined;

    const buyAmount = hasPackage
      ? packagesCount! * ingredient.packageSize!
      : totalAmount;

    const formattedBuyAmount = hasPackage
      ? `${packagesCount}× ${formatAmount(ingredient.packageSize!, ingredient.unit)}`
      : formattedAmount;

    const estimatedPrice = Math.round(buyAmount * ingredient.pricePerUnit);
    const ownedAtHome = !ingredient.isPantryStaple && ownedSet.has(ingredientId);

    const shoppingItem: ShoppingItem = {
      ingredientId,
      name: ingredient.name,
      aisle: ingredient.aisle,
      unit: ingredient.unit,
      totalAmount,
      formattedAmount,
      packageSize: ingredient.packageSize,
      packagesCount,
      buyAmount,
      formattedBuyAmount,
      neededPrice,
      estimatedPrice,
      fromRecipes: Array.from(data.fromRecipes),
      checked: checkedSet.has(ingredientId),
      isPantryStaple: ingredient.isPantryStaple,
      ownedAtHome,
    };

    if (ingredient.isPantryStaple) {
      pantryStaples.push(shoppingItem);
    } else if (ownedAtHome) {
      ownedItems.push(shoppingItem);
    } else {
      regularItems.push(shoppingItem);
    }
  }

  const byName = (a: ShoppingItem, b: ShoppingItem) =>
    a.name.localeCompare(b.name, 'cs');

  const sections: ShoppingSection[] = [];
  for (const { aisle, title } of AISLE_META) {
    const aisleItems = regularItems
      .filter((item) => item.aisle === aisle)
      .sort(byName);
    if (aisleItems.length > 0) {
      sections.push({ aisle, title, items: aisleItems });
    }
  }

  ownedItems.sort(byName);
  pantryStaples.sort(byName);

  const totalEstimatedCost = regularItems.reduce(
    (sum, item) => sum + item.estimatedPrice,
    0
  );

  const totalConsumptionCost = [...regularItems, ...ownedItems].reduce(
    (sum, item) => sum + item.neededPrice,
    0
  );

  const savedByOwnedCost = ownedItems.reduce(
    (sum, item) => sum + item.estimatedPrice,
    0
  );

  const uncheckedCount = regularItems.filter((item) => !item.checked).length;

  return {
    sections,
    ownedItems,
    pantryStaples,
    totalEstimatedCost,
    totalConsumptionCost,
    savedByOwnedCost,
    uncheckedCount,
  };
}
