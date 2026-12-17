export type SubscriptionPlanId = 'yearly' | 'monthly';

export type PaywallReason = 'plan_limit' | 'shopping' | 'manual';

export const FREE_PLAN_RECIPE_LIMIT = 1;

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  title: string;
  priceLabel: string;
  subLabel: string;
  badge?: string;
  trialDays: number;
  ctaLabel: string;
  renewalNote: string;
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionPlanId, SubscriptionPlan> = {
  yearly: {
    id: 'yearly',
    title: 'Roční plán',
    priceLabel: '399 Kč / rok',
    subLabel: 'vychází na ~33 Kč měsíčně',
    badge: '7 dní zdarma · −32 %',
    trialDays: 7,
    ctaLabel: 'Vyzkoušet 7 dní zdarma',
    renewalNote:
      '7 dní zdarma, poté 399 Kč / rok. Předplatné se automaticky obnovuje, zrušíš kdykoliv v Nastavení iPhonu.',
  },
  monthly: {
    id: 'monthly',
    title: 'Měsíční plán',
    priceLabel: '49 Kč / měsíc',
    subLabel: 'flexibilní měsíční platba',
    trialDays: 0,
    ctaLabel: 'Pokračovat za 49 Kč / měsíc',
    renewalNote:
      '49 Kč / měsíc. Předplatné se automaticky obnovuje, zrušíš kdykoliv v Nastavení iPhonu.',
  },
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Lokální simulace pro vývoj v Expo Go.
 * Ve Fázi 4 tady napojíme RevenueCat SDK bez úpravy jediné obrazovky.
 */
export async function purchasePlan(
  planId: SubscriptionPlanId
): Promise<{ success: boolean; planId: SubscriptionPlanId }> {
  await delay(650);
  return { success: true, planId };
}

export async function restorePurchases(): Promise<{
  restored: boolean;
  planId: SubscriptionPlanId | null;
}> {
  await delay(650);
  return { restored: false, planId: null };
}
