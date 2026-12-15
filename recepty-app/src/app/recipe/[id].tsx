import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    Check,
    Clock,
    Minus,
    Plus,
    RotateCcw,
    Trash2,
    Utensils,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { MealType } from '../../types/models';
import { calculateRecipeCost, formatAmount } from '../../utils/shoppingEngine';
import { formatServings } from '../../utils/text';

const MEAL_LABELS: Record<MealType, string> = {
  snidane: 'Snídaně',
  obed: 'Oběd',
  vecere: 'Večeře',
  svacina: 'Svačina',
};

const COVER_TINTS = ['#F5E6DF', '#EDE8DF', '#E7ECE6', '#F2E9DB'];

function getCoverTint(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COVER_TINTS[Math.abs(hash) % COVER_TINTS.length];
}

export default function RecipeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Array.isArray(id) ? id[0] : id;

  const recipe = recipeId ? RECIPES_MAP[recipeId] : undefined;

  const plan = useAppStore((s) => s.plan);
  const addRecipeToPlan = useAppStore((s) => s.addRecipeToPlan);
  const updateRecipeServings = useAppStore((s) => s.updateRecipeServings);
  const removeRecipeFromPlan = useAppStore((s) => s.removeRecipeFromPlan);

  const planEntry = useMemo(
    () => plan.find((item) => item.recipeId === recipe?.id),
    [plan, recipe?.id]
  );

  const [selectedServings, setSelectedServings] = useState<number>(
    planEntry?.servings ?? recipe?.defaultServings ?? 4
  );
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (planEntry) {
      setSelectedServings(planEntry.servings);
    } else if (recipe) {
      setSelectedServings(recipe.defaultServings);
    }
  }, [planEntry?.servings, recipe?.id]);

  if (!recipe) {
    return (
      <View style={[styles.notFound, { paddingTop: insets.top + spacing.xl }]}>
        <Text style={styles.notFoundTitle}>Recept se nepodařilo najít</Text>
        <Pressable onPress={() => router.back()} style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>Zpět na recepty</Text>
        </Pressable>
      </View>
    );
  }

  const ratio = selectedServings / recipe.defaultServings;
  const totalCost = calculateRecipeCost(recipe, INGREDIENTS_MAP, selectedServings);
  const perServingCost = Math.round(totalCost / selectedServings);
  const coverTint = getCoverTint(recipe.id);

  const ingredientRows = useMemo(() => {
    const resolved = recipe.ingredients
      .map((item) => {
        const ingredient = INGREDIENTS_MAP[item.ingredientId];
        if (!ingredient) return null;
        return {
          ingredientId: item.ingredientId,
          name: ingredient.name,
          formattedAmount: formatAmount(item.amount * ratio, ingredient.unit),
          note: item.note,
          isPantryStaple: ingredient.isPantryStaple,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    return {
      main: resolved.filter((row) => !row.isPantryStaple),
      pantry: resolved.filter((row) => row.isPantryStaple),
    };
  }, [recipe, ratio]);

  const toggleIngredient = (ingredientId: string) => {
    setCheckedIngredients((prev) =>
      prev.includes(ingredientId)
        ? prev.filter((item) => item !== ingredientId)
        : [...prev, ingredientId]
    );
  };

  const toggleStep = (stepIndex: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepIndex)
        ? prev.filter((idx) => idx !== stepIndex)
        : [...prev, stepIndex]
    );
  };

  const handleDecrease = () => {
    setSelectedServings((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setSelectedServings((prev) => Math.min(12, prev + 1));
  };

  const handlePrimaryAction = () => {
    if (planEntry) {
      updateRecipeServings(recipe.id, selectedServings);
    } else {
      addRecipeToPlan(recipe.id, selectedServings);
    }
  };

  const hasUnsavedServingsChange =
    planEntry !== undefined && planEntry.servings !== selectedServings;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.cover,
            { backgroundColor: coverTint, paddingTop: insets.top },
          ]}
        >
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            style={({ pressed }) => [
              styles.backBtn,
              { top: insets.top + spacing.sm },
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />
          </Pressable>

          <Utensils size={42} color={colors.primary} strokeWidth={1.5} />

          <View style={styles.coverBadges}>
            <View style={styles.metaPill}>
              <Clock size={13} color={colors.textPrimary} />
              <Text style={styles.metaPillText}>
                {recipe.prepTimeMinutes} min
              </Text>
            </View>

            <View style={styles.pricePill}>
              <Text style={styles.pricePillText}>
                ~{perServingCost} Kč / porce
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.headerBlock}>
            <View style={styles.mealRow}>
              {recipe.mealTypes.map((type) => (
                <Text key={type} style={styles.mealTag}>
                  {MEAL_LABELS[type]}
                </Text>
              ))}
            </View>
            <Text style={styles.title}>{recipe.title}</Text>
            <Text style={styles.costSummary}>
              Odhad za {formatServings(selectedServings)}: ~{totalCost} Kč
            </Text>
          </View>

          <View style={styles.servingsCard}>
            <View>
              <Text style={styles.servingsLabel}>Počet porcí</Text>
              <Text style={styles.servingsHint}>
                Suroviny i cena se hned přepočítají
              </Text>
            </View>

            <View style={styles.stepper}>
              <Pressable
                onPress={handleDecrease}
                disabled={selectedServings <= 1}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.stepBtn,
                  selectedServings <= 1 && styles.stepBtnDisabled,
                  pressed && styles.pressed,
                ]}
              >
                <Minus size={16} color={colors.primary} strokeWidth={2.5} />
              </Pressable>

              <Text style={styles.stepperValue}>{selectedServings}</Text>

              <Pressable
                onPress={handleIncrease}
                disabled={selectedServings >= 12}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.stepBtn,
                  selectedServings >= 12 && styles.stepBtnDisabled,
                  pressed && styles.pressed,
                ]}
              >
                <Plus size={16} color={colors.primary} strokeWidth={2.5} />
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Suroviny</Text>
              {checkedIngredients.length > 0 && (
                <Pressable
                  onPress={() => setCheckedIngredients([])}
                  hitSlop={8}
                  style={styles.resetInline}
                >
                  <RotateCcw size={13} color={colors.textSecondary} />
                  <Text style={styles.resetInlineText}>Zrušit fajfky</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.cardList}>
              {ingredientRows.main.map((item, idx) => {
                const isChecked = checkedIngredients.includes(item.ingredientId);
                const isLast = idx === ingredientRows.main.length - 1;

                return (
                  <Pressable
                    key={item.ingredientId}
                    onPress={() => toggleIngredient(item.ingredientId)}
                    style={[styles.ingredientRow, !isLast && styles.rowBorder]}
                  >
                    <View
                      style={[styles.checkbox, isChecked && styles.checkboxDone]}
                    >
                      {isChecked && (
                        <Check size={13} color={colors.white} strokeWidth={3} />
                      )}
                    </View>

                    <View style={styles.ingredientInfo}>
                      <Text
                        style={[
                          styles.ingredientName,
                          isChecked && styles.textDone,
                        ]}
                      >
                        {item.name}
                      </Text>
                      {item.note && (
                        <Text style={styles.ingredientNote}>{item.note}</Text>
                      )}
                    </View>

                    <Text
                      style={[
                        styles.ingredientAmount,
                        isChecked && styles.textDone,
                      ]}
                    >
                      {item.formattedAmount}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {ingredientRows.pantry.length > 0 && (
              <View style={styles.pantryBox}>
                <Text style={styles.pantryTitle}>Základ spíže</Text>
                <Text style={styles.pantryItems}>
                  {ingredientRows.pantry
                    .map((item) => `${item.name} (${item.formattedAmount})`)
                    .join(' · ')}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Postup vaření</Text>
              {completedSteps.length > 0 && (
                <Pressable
                  onPress={() => setCompletedSteps([])}
                  hitSlop={8}
                  style={styles.resetInline}
                >
                  <Text style={styles.stepProgressText}>
                    {completedSteps.length}/{recipe.steps.length} hotovo
                  </Text>
                </Pressable>
              )}
            </View>

            <View style={styles.stepsList}>
              {recipe.steps.map((stepText, index) => {
                const isDone = completedSteps.includes(index);

                return (
                  <Pressable
                    key={index}
                    onPress={() => toggleStep(index)}
                    style={({ pressed }) => [
                      styles.stepCard,
                      isDone && styles.stepCardDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.stepNumberBadge,
                        isDone && styles.stepNumberBadgeDone,
                      ]}
                    >
                      {isDone ? (
                        <Check size={14} color={colors.white} strokeWidth={3} />
                      ) : (
                        <Text style={styles.stepNumberText}>{index + 1}</Text>
                      )}
                    </View>

                    <Text
                      style={[styles.stepText, isDone && styles.stepTextDone]}
                    >
                      {stepText}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        {planEntry ? (
          <View style={styles.bottomInPlanRow}>
            <Pressable
              onPress={() => removeRecipeFromPlan(recipe.id)}
              style={({ pressed }) => [
                styles.removeIconBtn,
                pressed && styles.pressed,
              ]}
            >
              <Trash2 size={18} color={colors.danger} />
            </Pressable>

            {hasUnsavedServingsChange ? (
              <Pressable
                onPress={handlePrimaryAction}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>
                  Uložit {formatServings(selectedServings)} (~{totalCost} Kč)
                </Text>
              </Pressable>
            ) : (
              <View style={styles.inPlanConfirm}>
                <Check size={17} color={colors.primary} strokeWidth={2.6} />
                <Text style={styles.inPlanConfirmText}>
                  V týdenním plánu ({formatServings(planEntry.servings)})
                </Text>
              </View>
            )}
          </View>
        ) : (
          <Pressable
            onPress={handlePrimaryAction}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
          >
            <Plus size={18} color={colors.white} strokeWidth={2.5} />
            <Text style={styles.primaryBtnText}>
              Přidat do plánu ({formatServings(selectedServings)} · ~{totalCost} Kč)
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.75,
  },
  notFound: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  backFallbackBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  backFallbackText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  cover: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverBadges: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  metaPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pricePill: {
    backgroundColor: colors.textPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  pricePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  headerBlock: {
    gap: 4,
  },
  mealRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  mealTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 32,
  },
  costSummary: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  servingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  servingsLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  servingsHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.35,
  },
  stepperValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    minWidth: 28,
    textAlign: 'center',
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  resetInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resetInlineText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  stepProgressText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  cardList: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.8,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ingredientInfo: {
    flex: 1,
    gap: 2,
  },
  ingredientName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  ingredientNote: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  ingredientAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  textDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  pantryBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 4,
  },
  pantryTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  pantryItems: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  stepsList: {
    gap: spacing.sm + 2,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
  },
  stepCardDone: {
    backgroundColor: colors.surfaceMuted,
    borderColor: 'transparent',
  },
  stepNumberBadge: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberBadgeDone: {
    backgroundColor: colors.success,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  stepTextDone: {
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  bottomInPlanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  removeIconBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  inPlanConfirm: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  inPlanConfirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
});
