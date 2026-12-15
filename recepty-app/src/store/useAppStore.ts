import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ManualShoppingItem, PlanEntry } from '../types/models';

interface AppState {
  plan: PlanEntry[];
  checkedIngredientIds: string[];
  manualItems: ManualShoppingItem[];
  weeklyBudgetCap: number | null;
  isPro: boolean;

  addRecipeToPlan: (recipeId: string, servings: number) => void;
  updateRecipeServings: (recipeId: string, servings: number) => void;
  removeRecipeFromPlan: (recipeId: string) => void;
  clearPlan: () => void;

  toggleIngredientChecked: (ingredientId: string) => void;
  addManualItem: (label: string) => void;
  toggleManualItem: (id: string) => void;
  removeManualItem: (id: string) => void;
  clearCheckedItems: () => void;

  setWeeklyBudgetCap: (cap: number | null) => void;
  setIsPro: (isPro: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      plan: [],
      checkedIngredientIds: [],
      manualItems: [],
      weeklyBudgetCap: 800,
      isPro: false,

      addRecipeToPlan: (recipeId, servings) =>
        set((state) => {
          const existing = state.plan.find((item) => item.recipeId === recipeId);
          if (existing) {
            return {
              plan: state.plan.map((item) =>
                item.recipeId === recipeId
                  ? { ...item, servings: item.servings + servings }
                  : item
              ),
            };
          }
          return {
            plan: [...state.plan, { recipeId, servings }],
          };
        }),

      updateRecipeServings: (recipeId, servings) =>
        set((state) => {
          if (servings <= 0) {
            return {
              plan: state.plan.filter((item) => item.recipeId !== recipeId),
            };
          }
          return {
            plan: state.plan.map((item) =>
              item.recipeId === recipeId ? { ...item, servings } : item
            ),
          };
        }),

      removeRecipeFromPlan: (recipeId) =>
        set((state) => ({
          plan: state.plan.filter((item) => item.recipeId !== recipeId),
        })),

      clearPlan: () =>
        set({
          plan: [],
          checkedIngredientIds: [],
        }),

      toggleIngredientChecked: (ingredientId) =>
        set((state) => {
          const exists = state.checkedIngredientIds.includes(ingredientId);
          return {
            checkedIngredientIds: exists
              ? state.checkedIngredientIds.filter((id) => id !== ingredientId)
              : [...state.checkedIngredientIds, ingredientId],
          };
        }),

      addManualItem: (label) =>
        set((state) => {
          const trimmed = label.trim();
          if (!trimmed) return state;
          return {
            manualItems: [
              ...state.manualItems,
              {
                id: `man_${Date.now()}`,
                label: trimmed,
                checked: false,
              },
            ],
          };
        }),

      toggleManualItem: (id) =>
        set((state) => ({
          manualItems: state.manualItems.map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          ),
        })),

      removeManualItem: (id) =>
        set((state) => ({
          manualItems: state.manualItems.filter((item) => item.id !== id),
        })),

      clearCheckedItems: () =>
        set((state) => ({
          checkedIngredientIds: [],
          manualItems: state.manualItems.filter((item) => !item.checked),
        })),

      setWeeklyBudgetCap: (cap) =>
        set({
          weeklyBudgetCap: cap !== null && cap > 0 ? Math.round(cap) : null,
        }),

      setIsPro: (isPro) => set({ isPro }),
    }),
    {
      name: 'recepty-app-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
