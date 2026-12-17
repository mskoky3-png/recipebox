import { useRouter } from 'expo-router';
import { Search, Sparkles, X } from 'lucide-react-native';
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
import { AppHeader } from '../../components/AppHeader';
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
  const isPro = useAppStore((s) => s.isPro);
  const addRecipeToPlan = useAppStore((s) => s.addRecipeToPlan);
  const updateRecipeServings = useAppStore((s) => s.updateRecipeServings);
  const openPaywall = useAppStore((s) => s.openPaywall);
  const toggleDevPro = useAppStore((s) => s.toggleDevPro);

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
    <View style={styles.screen}>
      <AppHeader
        showBrandAsTitle
        rightSlot={
          <View style={styles.headerRight}>
            {__DEV__ && (
              <Pressable
                onPress={toggleDevPro}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.devPill,
                  isPro && styles.devPillPro,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.devPillText}>
                  {isPro ? 'DEV: PRO' : 'DEV: FREE'}
                </Text>
              </Pressable>
            )}

            {!isPro && (
              <Pressable
                onPress={() => openPaywall('manual')}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.proBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Sparkles size={12} color={colors.primary} strokeWidth={2.5} />
                <Text style={styles.proBtnText}>PRO</Text>
              </Pressable>
            )}

            <View style={styles.countPill}>
              <Text style={styles.countText}>
                {filteredRecipes.length}/{RECIPES.length}
              </Text>
            </View>
          </View>
        }
      >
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
      </AppHeader>

      <View style={styles.filtersBar}>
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  devPill: {
    backgroundColor: 'rgba(28, 25, 23, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  devPillPro: {
    backgroundColor: colors.success,
  },
  devPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.3,
  },
  proBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  proBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
  },
  countPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.white,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  filtersBar: {
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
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
