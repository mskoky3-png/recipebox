import { Clock, Minus, Plus, Utensils } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { INGREDIENTS_MAP } from '../data/catalog';
import { colors, radii, spacing } from '../theme/tokens';
import { MealType, Recipe } from '../types/models';
import { calculateRecipeCost } from '../utils/shoppingEngine';
import { formatServings } from '../utils/text';

interface RecipeCardProps {
  recipe: Recipe;
  planServings: number;
  onPress: () => void;
  onAdd: () => void;
  onChangeServings: (newServings: number) => void;
}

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

export function RecipeCard({
  recipe,
  planServings,
  onPress,
  onAdd,
  onChangeServings,
}: RecipeCardProps) {
  const totalCost = calculateRecipeCost(recipe, INGREDIENTS_MAP);
  const perServing = Math.round(totalCost / recipe.defaultServings);
  const inPlan = planServings > 0;
  const coverTint = getCoverTint(recipe.id);

  return (
    <View style={[styles.card, inPlan && styles.cardActive]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <View style={[styles.cover, { backgroundColor: coverTint }]}>
          <Utensils size={28} color={colors.primary} strokeWidth={1.6} />

          <View style={styles.coverBadges}>
            <View style={styles.metaPill}>
              <Clock size={12} color={colors.textPrimary} />
              <Text style={styles.metaPillText}>
                {recipe.prepTimeMinutes} min
              </Text>
            </View>

            <View style={styles.pricePill}>
              <Text style={styles.pricePillText}>~{perServing} Kč / porce</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.mealRow}>
            {recipe.mealTypes.map((type) => (
              <Text key={type} style={styles.mealTag}>
                {MEAL_LABELS[type]}
              </Text>
            ))}
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {recipe.title}
          </Text>

          <Text style={styles.subMeta}>
            Základ: {formatServings(recipe.defaultServings)} · celkem ~{totalCost} Kč
          </Text>
        </View>
      </Pressable>

      <View style={styles.footer}>
        {inPlan ? (
          <View style={styles.inPlanRow}>
            <Text style={styles.inPlanLabel}>V plánu</Text>

            <View style={styles.stepper}>
              <Pressable
                onPress={() => onChangeServings(planServings - 1)}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.stepBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Minus size={15} color={colors.primary} strokeWidth={2.5} />
              </Pressable>

              <Text style={styles.stepperValue}>
                {formatServings(planServings)}
              </Text>

              <Pressable
                onPress={() => onChangeServings(planServings + 1)}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.stepBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Plus size={15} color={colors.primary} strokeWidth={2.5} />
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={onAdd}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
          >
            <Plus size={16} color={colors.white} strokeWidth={2.4} />
            <Text style={styles.addBtnText}>
              Přidat do plánu ({formatServings(recipe.defaultServings)})
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardActive: {
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.78,
  },
  cover: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  coverBadges: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.sm + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pricePill: {
    backgroundColor: colors.textPrimary,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  pricePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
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
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 23,
  },
  subMeta: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md + 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm + 3,
    borderRadius: radii.md,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  inPlanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primarySoft,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.md,
  },
  inPlanLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    minWidth: 58,
    textAlign: 'center',
  },
});
