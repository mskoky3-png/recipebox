import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { buildShoppingSummary } from '../../utils/shoppingEngine';

export default function ShoppingScreen() {
  const plan = useAppStore((s) => s.plan);
  const checkedIngredientIds = useAppStore((s) => s.checkedIngredientIds);
  const toggleIngredientChecked = useAppStore((s) => s.toggleIngredientChecked);

  const summary = useMemo(
    () =>
      buildShoppingSummary(
        plan,
        RECIPES_MAP,
        INGREDIENTS_MAP,
        checkedIngredientIds
      ),
    [plan, checkedIngredientIds]
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Nákupní seznam</Text>

        {summary.sections.length === 0 ? (
          <Text style={styles.empty}>
            Seznam je prázdný. Přidej si recepty a suroviny se tu samy sečtou podle uliček.
          </Text>
        ) : (
          summary.sections.map((section) => (
            <View key={section.aisle} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.listCard}>
                {section.items.map((item) => (
                  <Pressable
                    key={item.ingredientId}
                    onPress={() => toggleIngredientChecked(item.ingredientId)}
                    style={styles.row}
                  >
                    <Text
                      style={[
                        styles.itemName,
                        item.checked && styles.itemChecked,
                      ]}
                    >
                      {item.checked ? '✓ ' : '○ '}
                      {item.name}
                    </Text>
                    <Text style={styles.itemAmount}>
                      {item.formattedAmount} · {item.estimatedPrice} Kč
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        )}

        {summary.pantryStaples.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Základ spíže (pravděpodobně máš doma)</Text>
            <Text style={styles.pantryList}>
              {summary.pantryStaples.map((i) => i.name).join(', ')}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  empty: { fontSize: 15, color: colors.textSecondary },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase' },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  itemChecked: { textDecorationLine: 'line-through', color: colors.textSecondary },
  itemAmount: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  pantryList: { fontSize: 14, color: colors.textSecondary },
});
