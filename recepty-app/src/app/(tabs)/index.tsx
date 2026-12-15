import { useRouter } from 'expo-router';
import { Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RecipeCard } from '../../components/RecipeCard';
import { INGREDIENTS_MAP, RECIPES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { calculateRecipeCost } from '../../utils/shoppingEngine';
import { normalizeText } from '../../utils/text';

type FilterKey = 'all' | 'quick' | 'budget' | 'snidane' | 'obed' | 'vecere';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Vše' },
  { key: 'quick', label: 'Do 30 min' },
  { key: 'budget', label: 'Do 55 Kč' },
  { key: 'snidane', label: 'Snídaně' },
  { key: 'obed', label: 'Oběd' },
  { key: 'vecere', label: 'Večeře' },
];

export default function RecipesScreen() {
  const router = useRouter();
  const plan = useAppStore((s) => s.plan);
  const addRecipeToPlan = useAppStore((s) => s.addRecipeToPlan);
  const updateRecipeServings = useAppStore((s) => s.updateRecipeServings);

  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const planByRecipeId = useMemo(
    () => Object.fromEntries(plan.map((item) => [item.recipeId, item.servings])),
    [plan]
  );

  const filteredRecipes = useMemo(() => {
    const normalizedQuery = normalizeText(query);

    return RECIPES.filter((recipe) => {
      if (activeFilter === 'quick' && recipe.prepTimeMinutes > 30) {
        return false;
      }

      if (activeFilter === 'budget') {
        const perServing =
          calculateRecipeCost(recipe, INGREDIENTS_MAP) / recipe.defaultServings;
        if (perServing > 55) return false;
      }

      if (
        (activeFilter === 'snidane' ||
          activeFilter === 'obed' ||
          activeFilter === 'vecere') &&
        !recipe.mealTypes.includes(activeFilter)
      ) {
        return false;
      }

      if (!normalizedQuery) return true;

      const titleMatch = normalizeText(recipe.title).includes(normalizedQuery);
      const tagMatch = recipe.tags.some((tag) =>
        normalizeText(tag).includes(normalizedQuery)
      );
      const ingredientMatch = recipe.ingredients.some((item) => {
        const ingredient = INGREDIENTS_MAP[item.ingredientId];
        return ingredient
          ? normalizeText(ingredient.name).includes(normalizedQuery)
          : false;
      });

      return titleMatch || tagMatch || ingredientMatch;
    });
  }, [query, activeFilter]);

  const resetFilters = () => {
    setQuery('');
    setActiveFilter('all');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Recepty</Text>
          <Text style={styles.countText}>
            {filteredRecipes.length} z {RECIPES.length}
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Hledej jídlo nebo surovinu (např. kuře)..."
            placeholderTextColor={colors.textSecondary}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <X size={18} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          keyboardShouldPersistTaps="handled"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <Pressable
                key={filter.key}
                onPress={() => setActiveFilter(filter.key)}
                style={[styles.chip, isActive && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, isActive && styles.chipTextActive]}
                >
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            planServings={planByRecipeId[item.id] ?? 0}
            onPress={() => router.push(`/recipe/${item.id}` as any)}
            onAdd={() => addRecipeToPlan(item.id, item.defaultServings)}
            onChangeServings={(servings) =>
              updateRecipeServings(item.id, servings)
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Žádný recept neodpovídá</Text>
            <Text style={styles.emptySubtitle}>
              Zkus jiné slovo nebo zruš aktivní filtr.
            </Text>
            <Pressable onPress={resetFilters} style={styles.resetBtn}>
              <Text style={styles.resetBtnText}>Zrušit filtry</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topSection: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  filterRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 3,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  resetBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
});
