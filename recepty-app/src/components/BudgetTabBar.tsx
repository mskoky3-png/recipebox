import { useRouter } from 'expo-router';
import {
  BookOpen,
  CalendarDays,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../data/catalog';
import { useAppStore } from '../store/useAppStore';
import { colors, radii, spacing } from '../theme/tokens';
import { buildShoppingSummary } from '../utils/shoppingEngine';

interface BottomTabBarProps {
  state: {
    index: number;
    routes: readonly { key: string; name: string }[];
  };
}

const PRESET_CAPS = [800, 1200, 1500, 2000];

const TAB_CONFIG: Record<
  string,
  { label: string; path: string; Icon: typeof BookOpen }
> = {
  index: { label: 'Recepty', path: '/', Icon: BookOpen },
  plan: { label: 'Plán', path: '/plan', Icon: CalendarDays },
  nakup: { label: 'Nákup', path: '/nakup', Icon: ShoppingBag },
};

export function BudgetTabBar({ state }: BottomTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const plan = useAppStore((s) => s.plan);
  const checkedIngredientIds = useAppStore((s) => s.checkedIngredientIds);
  const ownedIngredientIds = useAppStore((s) => s.ownedIngredientIds);
  const manualItems = useAppStore((s) => s.manualItems);
  const weeklyBudgetCap = useAppStore((s) => s.weeklyBudgetCap);
  const setWeeklyBudgetCap = useAppStore((s) => s.setWeeklyBudgetCap);

  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const summary = useMemo(
    () =>
      buildShoppingSummary(
        plan,
        RECIPES_MAP,
        INGREDIENTS_MAP,
        checkedIngredientIds,
        ownedIngredientIds
      ),
    [plan, checkedIngredientIds, ownedIngredientIds]
  );

  const manualUnchecked = manualItems.filter((item) => !item.checked).length;
  const totalUnchecked = summary.uncheckedCount + manualUnchecked;

  const cost = summary.totalEstimatedCost;
  const ratio = weeklyBudgetCap ? cost / weeklyBudgetCap : 0;
  const progressPercent = Math.min(100, Math.round(ratio * 100));
  const isOver = weeklyBudgetCap !== null && cost > weeklyBudgetCap;
  const isWarning = weeklyBudgetCap !== null && !isOver && ratio >= 0.85;

  const barColor = isOver
    ? colors.danger
    : isWarning
      ? colors.warning
      : colors.primary;

  const openBudgetModal = () => {
    setInputValue(weeklyBudgetCap ? String(weeklyBudgetCap) : '');
    setModalVisible(true);
  };

  const handleSaveCap = () => {
    const parsed = parseInt(inputValue.replace(/\D/g, ''), 10);
    setWeeklyBudgetCap(Number.isNaN(parsed) || parsed <= 0 ? null : parsed);
    setModalVisible(false);
  };

  return (
    <>
      <View
        style={[
          styles.container,
          { paddingBottom: Math.max(insets.bottom, spacing.sm) },
        ]}
      >
        <Pressable
          onPress={openBudgetModal}
          style={({ pressed }) => [
            styles.budgetBar,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.budgetRow}>
            <View style={styles.budgetLeft}>
              <Text style={styles.budgetLabel}>Odhad na pokladně</Text>
              {isOver && (
                <View style={styles.overBadge}>
                  <Text style={styles.overBadgeText}>
                    +{cost - (weeklyBudgetCap ?? 0)} Kč
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.budgetRight}>
              <Text
                style={[
                  styles.budgetValue,
                  isOver && { color: colors.danger },
                  isWarning && { color: colors.warning },
                ]}
              >
                {weeklyBudgetCap
                  ? `${cost} / ${weeklyBudgetCap} Kč`
                  : `${cost} Kč`}
              </Text>
              <SlidersHorizontal size={14} color={colors.textSecondary} />
            </View>
          </View>

          {weeklyBudgetCap !== null && (
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPercent}%`,
                    backgroundColor: barColor,
                  },
                ]}
              />
            </View>
          )}
        </Pressable>

        <View style={styles.tabRow}>
          {state.routes.map((route, index) => {
            const config = TAB_CONFIG[route.name];
            if (!config) return null;

            const isFocused = state.index === index;
            const { Icon, label, path } = config;
            const badgeCount =
              route.name === 'nakup'
                ? totalUnchecked
                : route.name === 'plan'
                  ? plan.length
                  : 0;

            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  if (!isFocused) {
                    router.navigate(path as any);
                  }
                }}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.tabButton,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.iconWrap}>
                  <Icon
                    size={22}
                    strokeWidth={isFocused ? 2.2 : 1.8}
                    color={isFocused ? colors.primary : colors.textSecondary}
                  />
                  {badgeCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    isFocused && styles.tabLabelActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Týdenní limit nákupu</Text>
            <Text style={styles.modalSubtitle}>
              Počítá reálná celá balení na pokladně. Položky označené „Mám doma“ se z limitu automaticky odečtou.
            </Text>

            <View style={styles.presetRow}>
              {PRESET_CAPS.map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => setInputValue(String(preset))}
                  style={[
                    styles.presetChip,
                    inputValue === String(preset) && styles.presetChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      inputValue === String(preset) &&
                        styles.presetChipTextActive,
                    ]}
                  >
                    {preset} Kč
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.inputRow}>
              <TextInput
                value={inputValue}
                onChangeText={setInputValue}
                keyboardType="number-pad"
                placeholder="Např. 1500"
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
              <Text style={styles.inputCurrency}>Kč</Text>
            </View>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setWeeklyBudgetCap(null);
                  setModalVisible(false);
                }}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Bez limitu</Text>
              </Pressable>

              <Pressable onPress={handleSaveCap} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Uložit</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  budgetBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm + 2,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.65,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  budgetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  overBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  overBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.danger,
  },
  budgetRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  budgetValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  progressTrack: {
    height: 4,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  tabRow: {
    flexDirection: 'row',
    paddingTop: spacing.xs,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs + 2,
    gap: 3,
  },
  iconWrap: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    minWidth: 17,
    height: 17,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 25, 23, 0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: spacing.lg,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  presetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  presetChipActive: {
    backgroundColor: colors.primarySoft,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  presetChipTextActive: {
    color: colors.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  inputCurrency: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
});
