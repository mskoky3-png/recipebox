import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  FREE_PLAN_RECIPE_LIMIT,
  PaywallReason,
  SubscriptionPlanId,
} from '../services/subscriptionService';
import { ManualItem, PlanEntry } from '../types/models';

interface AppState {
  plan: PlanEntry[];
  checkedIngredientIds: string[];
  ownedIngredientIds: string[];
  manualItems: ManualItem[];
  weeklyBudgetCap: number | null;

  isPro: boolean;
  activePlan: SubscriptionPlanId | null;

  /** Dočasný UI stav (neukládá se do AsyncStorage) */
  paywallReason: PaywallReason | null;
  pendingRecipe: PlanEntry | null;

  addRecipeToPlan: (recipeId: string, servings: number) => void;
  updateRecipeServings: (recipeId: string, servings: number) => void;
  removeRecipeFromPlan: (recipeId: string) => void;
  clearPlan: () => void;

  toggleIngredientChecked: (ingredientId: string) => void;
  toggleIngredientOwned: (ingredientId: string) => void;
  addManualItem: (label: string) => void;
  toggleManualItem: (id: string) => void;
  removeManualItem: (id: string) => void;
  clearCheckedItems: () => void;

  setWeeklyBudgetCap: (cap: number | null) => void;

  openPaywall: (reason: PaywallReason) => void;
  closePaywall: () => void;
  activatePro: (planId: SubscriptionPlanId) => void;
  syncProStatus: (isPro: boolean, activePlan: SubscriptionPlanId | null) => void;
  toggleDevPro: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      plan: [],
      checkedIngredientIds: [],
      ownedIngredientIds: [],
      manualItems: [],
      weeklyBudgetCap: 1500,

      isPro: false,
      activePlan: null,
      paywallReason: null,
      pendingRecipe: null,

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

          if (!state.isPro && state.plan.length >= FREE_PLAN_RECIPE_LIMIT) {
            return {
              paywallReason: 'plan_limit',
              pendingRecipe: { recipeId, servings },
            };
          }

          return { plan: [...state.plan, { recipeId, servings }] };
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

      toggleIngredientOwned: (ingredientId) =>
        set((state) => {
          const exists = state.ownedIngredientIds.includes(ingredientId);
          return {
            ownedIngredientIds: exists
              ? state.ownedIngredientIds.filter((id) => id !== ingredientId)
              : [...state.ownedIngredientIds, ingredientId],
            checkedIngredientIds: exists
              ? state.checkedIngredientIds
              : state.checkedIngredientIds.filter((id) => id !== ingredientId),
          };
        }),

      addManualItem: (label) =>
        set((state) => ({
          manualItems: [
            ...state.manualItems,
            {
              id: `man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              label,
              checked: false,
            },
          ],
        })),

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

      setWeeklyBudgetCap: (cap) => set({ weeklyBudgetCap: cap }),

      openPaywall: (reason) => set({ paywallReason: reason }),

      closePaywall: () => set({ paywallReason: null, pendingRecipe: null }),

      activatePro: (planId) =>
        set((state) => {
          let nextPlan = state.plan;
          if (
            state.pendingRecipe &&
            !state.plan.some(
              (item) => item.recipeId === state.pendingRecipe!.recipeId
            )
          ) {
            nextPlan = [...state.plan, state.pendingRecipe];
          }

          return {
            isPro: true,
            activePlan: planId,
            paywallReason: null,
            pendingRecipe: null,
            plan: nextPlan,
          };
        }),

      syncProStatus: (isPro, activePlan) => set({ isPro, activePlan }),

      toggleDevPro: () =>
        set((state) => ({
          isPro: !state.isPro,
          activePlan: !state.isPro ? 'yearly' : null,
        })),
    }),
    {
      name: 'recepty-app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        plan: state.plan,
        checkedIngredientIds: state.checkedIngredientIds,
        ownedIngredientIds: state.ownedIngredientIds,
        manualItems: state.manualItems,
        weeklyBudgetCap: state.weeklyBudgetCap,
        isPro: state.isPro,
        activePlan: state.activePlan,
      }),
    }
  )
);
