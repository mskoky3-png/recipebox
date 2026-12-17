import {
    CalendarDays,
    Check,
    Home,
    ShoppingBag,
    Sparkles,
    X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    PaywallReason,
    purchasePlan,
    restorePurchases,
    SUBSCRIPTION_PLANS,
    SubscriptionPlanId,
} from '../services/subscriptionService';
import { useAppStore } from '../store/useAppStore';
import { BRAND } from '../theme/brand';
import { colors, radii, spacing } from '../theme/tokens';

const HEADER_COPY: Record<
  PaywallReason,
  { title: string; subtitle: string }
> = {
  plan_limit: {
    title: 'Naplánuj si celý týden bez omezení',
    subtitle:
      'Zdarma vyzkoušíš 1 recept. S PRO poskládáš celý týdenní jídelníček a suroviny se ti samy sečtou.',
  },
  shopping: {
    title: 'Chytrý nákupní seznam na jeden klik',
    subtitle:
      'Suroviny seřazené podle uliček, reálná balení na pokladně i odečítání věcí, které už máš doma.',
  },
  manual: {
    title: `Odemkni ${BRAND.name} PRO`,
    subtitle:
      'Plánuj jídla na celý týden, nakupuj chytře podle uliček a drž účet na pokladně pod kontrolou.',
  },
};

const BENEFITS = [
  {
    icon: CalendarDays,
    title: 'Neomezený týdenní plán',
    desc: 'Přidej kolik jídel chceš a živě přepočítávej porce.',
  },
  {
    icon: ShoppingBag,
    title: 'Nákup podle uliček a balení',
    desc: 'Suroviny napříč recepty se sečtou do celých balení z obchodu.',
  },
  {
    icon: Home,
    title: 'Funkce „Mám doma“ a vlastní položky',
    desc: 'Jedním ťuknutím vyřadíš z rozpočtu to, co už čeká v lednici.',
  },
  {
    icon: Sparkles,
    title: 'Nové recepty v ceně',
    desc: 'Plný přístup ke všem budoucím receptům bez dalších poplatků.',
  },
];

const PLAN_ORDER: SubscriptionPlanId[] = ['yearly', 'monthly'];

export function PaywallModal() {
  const insets = useSafeAreaInsets();
  const paywallReason = useAppStore((s) => s.paywallReason);
  const closePaywall = useAppStore((s) => s.closePaywall);
  const activatePro = useAppStore((s) => s.activatePro);

  const [selectedPlanId, setSelectedPlanId] =
    useState<SubscriptionPlanId>('yearly');
  const [busy, setBusy] = useState(false);

  const visible = paywallReason !== null;
  const copy = HEADER_COPY[paywallReason ?? 'manual'];
  const selectedPlan = SUBSCRIPTION_PLANS[selectedPlanId];

  const handlePurchase = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await purchasePlan(selectedPlanId);
      if (result.success) {
        activatePro(result.planId);
      }
    } catch {
      Alert.alert(
        'Nákup se nepodařil',
        'Zkus to prosím za chvilku znovu.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await restorePurchases();
      if (result.restored && result.planId) {
        activatePro(result.planId);
        Alert.alert('Obnoveno', `${BRAND.name} PRO je znovu aktivní.`);
      } else {
        Alert.alert(
          'Žádné předplatné nenalezeno',
          'Pod tímto Apple ID jsme nenašli aktivní předplatné.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const openExternalUrl = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Nelze otevřít odkaz', url);
      }
    } catch {
      Alert.alert('Chyba', 'Odkaz se nepodařilo otevřít.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closePaywall}
    >
      <View style={styles.screen}>
        <View
          style={[
            styles.hero,
            {
              paddingTop:
                Platform.OS === 'ios'
                  ? spacing.lg
                  : Math.max(insets.top, spacing.lg),
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.proPill}>
              <Sparkles size={13} color={colors.white} strokeWidth={2.4} />
              <Text style={styles.proPillText}>{BRAND.name} PRO</Text>
            </View>

            <Pressable
              onPress={closePaywall}
              hitSlop={10}
              disabled={busy}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}
            >
              <X size={20} color={colors.white} strokeWidth={2.4} />
            </Pressable>
          </View>

          <Text style={styles.heroTitle}>{copy.title}</Text>
          <Text style={styles.heroSubtitle}>{copy.subtitle}</Text>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.benefitsCard}>
            {BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              const isLast = idx === BENEFITS.length - 1;
              return (
                <View
                  key={item.title}
                  style={[styles.benefitRow, !isLast && styles.rowBorder]}
                >
                  <View style={styles.benefitIconWrap}>
                    <Icon size={18} color={colors.primary} strokeWidth={2.1} />
                  </View>
                  <View style={styles.benefitTextWrap}>
                    <Text style={styles.benefitTitle}>{item.title}</Text>
                    <Text style={styles.benefitDesc}>{item.desc}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.plansWrap}>
            {PLAN_ORDER.map((planId) => {
              const plan = SUBSCRIPTION_PLANS[planId];
              const isSelected = selectedPlanId === planId;

              return (
                <Pressable
                  key={plan.id}
                  onPress={() => setSelectedPlanId(plan.id)}
                  disabled={busy}
                  style={({ pressed }) => [
                    styles.planCard,
                    isSelected && styles.planCardSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.radioOuter,
                      isSelected && styles.radioOuterSelected,
                    ]}
                  >
                    {isSelected && (
                      <Check size={13} color={colors.white} strokeWidth={3} />
                    )}
                  </View>

                  <View style={styles.planInfo}>
                    <View style={styles.planTitleRow}>
                      <Text style={styles.planTitle}>{plan.title}</Text>
                      {plan.badge && (
                        <View style={styles.planBadge}>
                          <Text style={styles.planBadgeText}>{plan.badge}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.planSub}>{plan.subLabel}</Text>
                  </View>

                  <Text
                    style={[
                      styles.planPrice,
                      isSelected && styles.planPriceSelected,
                    ]}
                  >
                    {plan.priceLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handlePurchase}
            disabled={busy}
            style={({ pressed }) => [
              styles.ctaBtn,
              busy && styles.ctaBtnBusy,
              pressed && styles.pressed,
            ]}
          >
            {busy ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.ctaBtnText}>{selectedPlan.ctaLabel}</Text>
            )}
          </Pressable>

          <Text style={styles.renewalNote}>{selectedPlan.renewalNote}</Text>

          {__DEV__ && (
            <Text style={styles.devNote}>
              Testovací režim Expo Go — platba se nestrhává, odemkne PRO lokálně.
            </Text>
          )}

          <View style={styles.footerLinks}>
            <Pressable onPress={handleRestore} disabled={busy} hitSlop={8}>
              <Text style={styles.footerLinkText}>Obnovit nákup</Text>
            </Pressable>
            <Text style={styles.footerDot}>·</Text>
            <Pressable
              onPress={() => openExternalUrl(BRAND.urls.terms)}
              hitSlop={8}
            >
              <Text style={styles.footerLinkText}>Podmínky</Text>
            </Pressable>
            <Text style={styles.footerDot}>·</Text>
            <Pressable
              onPress={() => openExternalUrl(BRAND.urls.privacy)}
              hitSlop={8}
            >
              <Text style={styles.footerLinkText}>Soukromí</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.78,
  },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  proPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  proPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.4,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.white,
    lineHeight: 30,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  benefitsCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  benefitIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitTextWrap: {
    flex: 1,
    gap: 2,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  benefitDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  plansWrap: {
    gap: spacing.sm + 2,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md + 2,
  },
  planCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF9F6',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 1.8,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  planInfo: {
    flex: 1,
    gap: 3,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  planTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  planBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  planBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  planSub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  planPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  planPriceSelected: {
    color: colors.primary,
  },
  ctaBtn: {
    height: 52,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaBtnBusy: {
    opacity: 0.75,
  },
  ctaBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.white,
  },
  renewalNote: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: -spacing.sm,
  },
  devNote: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    textAlign: 'center',
    backgroundColor: colors.primarySoft,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  footerLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  footerDot: {
    fontSize: 12,
    color: colors.border,
  },
});
