import { useRouter } from 'expo-router';
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react-native';
import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { calculateRecipeCost } from '../../utils/shoppingEngine';
import { formatServings } from '../../utils/text';

function formatRecipesCount(count: number): string {
  if (count === 1) return '1 jídlo';
  if (count >= 2 && count <= 4) return `${count} jídla`;
  return `${count} jídel`;
}

export default function PlanScreen() {
  const router = useRouter();
  const plan = useAppStore((s) => s.plan);
  const updateRecipeServings = useAppStore((s) => s.updateRecipeServings);
  const removeRecipeFromPlan = useAppStore((s) => s.removeRecipeFromPlan);
  const clearPlan = useAppStore((s) => s.clearPlan);

  const planDetails = useMemo(() => {
    const items = plan
      .map((entry) => {
        const recipe = RECIPES_MAP[entry.recipeId];
        if (!recipe) return null;
        const cost = calculateRecipeCost(recipe, INGREDIENTS_MAP, entry.servings);
        const perServing = Math.round(cost / entry.servings);
        return { entry, recipe, cost, perServing };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const totalServings = items.reduce((sum, i) => sum + i.entry.servings, 0);
    const totalCost = items.reduce((sum, i) => sum + i.cost, 0);
    const avgPerServing =
      totalServings > 0 ? Math.round(totalCost / totalServings) : 0;

    return { items, totalServings, totalCost, avgPerServing };
  }, [plan]);

  const confirmClearPlan = () => {
    Alert.alert(
      'Vyčistit týdenní plán?',
      'Odebere všechna naplánovaná jídla a vyčistí odškrtnuté suroviny v nákupu.',
      [
        { text: 'Zrušit', style: 'cancel' },
        { text: 'Vyčistit', style: 'destructive', onPress: clearPlan },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>Týdenní plán</Text>
          {planDetails.items.length > 0 && (
            <Pressable
              onPress={confirmClearPlan}
              hitSlop={8}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.clearText}>Vyčistit</Text>
            </Pressable>
          )}
        </View>

        {planDetails.items.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>
              <CalendarDays size={28} color={colors.primary} strokeWidth={1.8} />
            </View>
            <Text style={styles.emptyTitle}>Zatím nemáš nic v plánu</Text>
            <Text style={styles.emptySubtitle}>
              Vyber si recepty na týden a nákupní seznam i rozpočet se spočítají samy.
            </Text>
            <Pressable
              onPress={() => router.navigate('/' as any)}
              style={({ pressed }) => [
                styles.emptyBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.emptyBtnText}>Vybrat recepty</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>
                  {formatRecipesCount(planDetails.items.length)}
                </Text>
                <Text style={styles.statLabel}>Naplánováno</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBox}>
                <Text style={styles.statValue}>
                  {formatServings(planDetails.totalServings)}
                </Text>
                <Text style={styles.statLabel}>Celkem porcí</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  ~{planDetails.avgPerServing} Kč
                </Text>
                <Text style={styles.statLabel}>Průměr / porce</Text>
              </View>
            </View>

            <View style={styles.list}>
              {planDetails.items.map(({ entry, recipe, cost, perServing }) => (
                <View key={entry.recipeId} style={styles.card}>
                  <Pressable
                    onPress={() => router.push(`/recipe/${recipe.id}` as any)}
                    style={({ pressed }) => [
                      styles.cardTop,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {recipe.title}
                      </Text>
                      <View style={styles.metaRow}>
                        <Clock size={12} color={colors.textSecondary} />
                        <Text style={styles.cardMeta}>
                          {recipe.prepTimeMinutes} min · ~{perServing} Kč/porce · celkem ~{cost} Kč
                        </Text>
                      </View>
                    </View>
                    <ChevronRight size={18} color={colors.textSecondary} />
                  </Pressable>

                  <View style={styles.cardFooter}>
                    <View style={styles.stepper}>
                      <Pressable
                        onPress={() =>
                          updateRecipeServings(
                            entry.recipeId,
                            entry.servings - 1
                          )
                        }
                        hitSlop={6}
                        style={({ pressed }) => [
                          styles.stepBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Minus
                          size={15}
                          color={colors.primary}
                          strokeWidth={2.5}
                        />
                      </Pressable>

                      <Text style={styles.servings}>
                        {formatServings(entry.servings)}
                      </Text>

                      <Pressable
                        onPress={() =>
                          updateRecipeServings(
                            entry.recipeId,
                            entry.servings + 1
                          )
                        }
                        hitSlop={6}
                        style={({ pressed }) => [
                          styles.stepBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Plus
                          size={15}
                          color={colors.primary}
                          strokeWidth={2.5}
                        />
                      </Pressable>
                    </View>

                    <Pressable
                      onPress={() => removeRecipeFromPlan(entry.recipeId)}
                      hitSlop={8}
                      style={({ pressed }) => [
                        styles.removeBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Trash2 size={16} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => router.navigate('/nakup' as any)}
              style={({ pressed }) => [
                styles.goShoppingBtn,
                pressed && styles.pressed,
              ]}
            >
              <ShoppingBag size={18} color={colors.white} strokeWidth={2.2} />
              <Text style={styles.goShoppingText}>
                Přejít na nákupní seznam
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  pressed: {
    opacity: 0.72,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.danger,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  emptyBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  emptyBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  cardInfo: {
    flex: 1,
    gap: 5,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cardMeta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: '#FCFBF9',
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
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servings: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    minWidth: 60,
    textAlign: 'center',
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goShoppingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md + 2,
    borderRadius: radii.md,
  },
  goShoppingText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
});
