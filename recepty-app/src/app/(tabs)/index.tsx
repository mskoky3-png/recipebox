import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { calculateRecipeCost } from '../../utils/shoppingEngine';

export default function RecipesScreen() {
  const addRecipeToPlan = useAppStore((s) => s.addRecipeToPlan);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Recepty</Text>
        <Text style={styles.subtitle}>
          Testovací kostra — zkus přidat recepty a sleduj spodní rozpočet i sloučený nákup.
        </Text>

        {RECIPES.map((recipe) => {
          const totalCost = calculateRecipeCost(recipe, INGREDIENTS_MAP);
          const perServing = Math.round(totalCost / recipe.defaultServings);

          return (
            <View key={recipe.id} style={styles.card}>
              <Text style={styles.cardTitle}>{recipe.title}</Text>
              <Text style={styles.cardMeta}>
                {recipe.prepTimeMinutes} min · {recipe.defaultServings} porce · ~{perServing} Kč/porce ({totalCost} Kč)
              </Text>
              <Pressable
                onPress={() => addRecipeToPlan(recipe.id, recipe.defaultServings)}
                style={styles.addBtn}
              >
                <Text style={styles.addBtnText}>+ Přidat do plánu</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  cardMeta: { fontSize: 13, color: colors.textSecondary },
  addBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    marginTop: spacing.xs,
  },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
});
