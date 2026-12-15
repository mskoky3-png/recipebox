import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { calculateRecipeCost } from '../../utils/shoppingEngine';

export default function PlanScreen() {
  const plan = useAppStore((s) => s.plan);
  const updateRecipeServings = useAppStore((s) => s.updateRecipeServings);
  const clearPlan = useAppStore((s) => s.clearPlan);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Týdenní plán</Text>
          {plan.length > 0 && (
            <Pressable onPress={clearPlan}>
              <Text style={styles.clearText}>Vyčistit</Text>
            </Pressable>
          )}
        </View>

        {plan.length === 0 ? (
          <Text style={styles.empty}>
            Zatím nemáš vybraná žádná jídla. Přidej si je v záložce Recepty.
          </Text>
        ) : (
          plan.map((entry) => {
            const recipe = RECIPES_MAP[entry.recipeId];
            if (!recipe) return null;
            const cost = calculateRecipeCost(recipe, INGREDIENTS_MAP, entry.servings);

            return (
              <View key={entry.recipeId} style={styles.card}>
                <Text style={styles.cardTitle}>{recipe.title}</Text>
                <Text style={styles.cardMeta}>Odhad ceny: {cost} Kč</Text>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => updateRecipeServings(entry.recipeId, entry.servings - 1)}
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </Pressable>
                  <Text style={styles.servings}>{entry.servings} porce</Text>
                  <Pressable
                    onPress={() => updateRecipeServings(entry.recipeId, entry.servings + 1)}
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  clearText: { fontSize: 14, fontWeight: '600', color: colors.danger },
  empty: { fontSize: 15, color: colors.textSecondary, marginTop: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  cardMeta: { fontSize: 13, color: colors.textSecondary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  servings: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
});
