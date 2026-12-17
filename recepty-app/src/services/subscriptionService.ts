import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, {
    CustomerInfo,
    LOG_LEVEL,
} from 'react-native-purchases';

export type SubscriptionPlanId = 'yearly' | 'monthly';

export type PaywallReason = 'plan_limit' | 'shopping' | 'manual';

export const FREE_PLAN_RECIPE_LIMIT = 1;

/** Přesný identifikátor z RevenueCat → Entitlements */
const PRO_ENTITLEMENT_ID = 'pro';

/**
 * Veřejný iOS API klíč z RevenueCat (začíná na "appl_...").
 * Doplníme ho hned po napojení App Store Connect.
 */
const REVENUECAT_IOS_API_KEY = '';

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

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let configured = false;

export function isLivePurchasesEnabled(): boolean {
  return (
    !isExpoGo &&
    Platform.OS === 'ios' &&
    REVENUECAT_IOS_API_KEY.trim().length > 0
  );
}

function extractProState(customerInfo: CustomerInfo): {
  isPro: boolean;
  activePlan: SubscriptionPlanId | null;
} {
  const entitlement = customerInfo.entitlements.active[PRO_ENTITLEMENT_ID];
  if (!entitlement) {
    return { isPro: false, activePlan: null };
  }

  const productId = entitlement.productIdentifier.toLowerCase();
  const activePlan: SubscriptionPlanId = productId.includes('month')
    ? 'monthly'
    : 'yearly';

  return { isPro: true, activePlan };
}

/**
 * Inicializuje RevenueCat při startu aplikace a vrátí aktuální stav PRO.
 * V Expo Go vrací null, aby nepřepisoval lokální DEV přepínač.
 */
export async function initSubscriptions(): Promise<{
  isPro: boolean;
  activePlan: SubscriptionPlanId | null;
} | null> {
  if (!isLivePurchasesEnabled()) {
    return null;
  }

  try {
    if (!configured) {
      if (__DEV__) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      }
      Purchases.configure({ apiKey: REVENUECAT_IOS_API_KEY });
      configured = true;
    }

    const customerInfo = await Purchases.getCustomerInfo();
    return extractProState(customerInfo);
  } catch (err) {
    console.warn('RevenueCat init error:', err);
    return null;
  }
}

export async function purchasePlan(
  planId: SubscriptionPlanId
): Promise<{ success: boolean; planId: SubscriptionPlanId }> {
  if (!isLivePurchasesEnabled()) {
    await delay(650);
    return { success: true, planId };
  }

  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    const pkg = planId === 'yearly' ? current?.annual : current?.monthly;

    if (!pkg) {
      throw new Error(`Balíček pro plán "${planId}" nebyl v RevenueCat nalezen.`);
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const { isPro } = extractProState(customerInfo);
    return { success: isPro, planId };
  } catch (err: unknown) {
    const cancelled =
      typeof err === 'object' &&
      err !== null &&
      'userCancelled' in err &&
      Boolean((err as { userCancelled?: boolean }).userCancelled);

    if (cancelled) {
      return { success: false, planId };
    }

    throw err;
  }
}

export async function restorePurchases(): Promise<{
  restored: boolean;
  planId: SubscriptionPlanId | null;
}> {
  if (!isLivePurchasesEnabled()) {
    await delay(650);
    return { restored: false, planId: null };
  }

  const customerInfo = await Purchases.restorePurchases();
  const { isPro, activePlan } = extractProState(customerInfo);
  return { restored: isPro, planId: activePlan };
}
