import { useRouter } from 'expo-router';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme/tokens';
import { buildShoppingSummary } from '../../utils/shoppingEngine';

export default function ShoppingScreen() {
  const router = useRouter();
  const plan = useAppStore((s) => s.plan);
  const checkedIngredientIds = useAppStore((s) => s.checkedIngredientIds);
  const manualItems = useAppStore((s) => s.manualItems);
  const toggleIngredientChecked = useAppStore((s) => s.toggleIngredientChecked);
  const addManualItem = useAppStore((s) => s.addManualItem);
  const toggleManualItem = useAppStore((s) => s.toggleManualItem);
  const removeManualItem = useAppStore((s) => s.removeManualItem);
  const clearCheckedItems = useAppStore((s) => s.clearCheckedItems);

  const [manualInput, setManualInput] = useState('');
  const [pantryExpanded, setPantryExpanded] = useState(false);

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

  const totalRegularCount = useMemo(
    () => summary.sections.reduce((sum, s) => sum + s.items.length, 0),
    [summary.sections]
  );

  const checkedRegularCount = totalRegularCount - summary.uncheckedCount;
  const checkedManualCount = manualItems.filter((item) => item.checked).length;
  const totalCount = totalRegularCount + manualItems.length;
  const totalCheckedCount = checkedRegularCount + checkedManualCount;
  const hasAnyChecked =
    checkedIngredientIds.length > 0 || checkedManualCount > 0;

  const handleAddManual = () => {
    const trimmed = manualInput.trim();
    if (!trimmed) return;
    addManualItem(trimmed);
    setManualInput('');
  };

  const confirmResetChecked = () => {
    Alert.alert(
      'Vyčistit odškrtnuté?',
      'Odškrtne zpět suroviny z receptů a odstraní zakoupené vlastní položky.',
      [
        { text: 'Zrušit', style: 'cancel' },
        { text: 'Vyčistit', onPress: clearCheckedItems },
      ]
    );
  };

  const isEmpty =
    summary.sections.length === 0 &&
    manualItems.length === 0 &&
    summary.pantryStaples.length === 0;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Nákupní seznam</Text>
            {totalCount > 0 && (
              <Text style={styles.progressText}>
                {totalCheckedCount} z {totalCount} v košíku
              </Text>
            )}
          </View>

          {hasAnyChecked && (
            <Pressable
              onPress={confirmResetChecked}
              hitSlop={8}
              style={({ pressed }) => [
                styles.resetBtn,
                pressed && styles.pressed,
              ]}
            >
              <RotateCcw size={14} color={colors.textSecondary} />
              <Text style={styles.resetBtnText}>Vyčistit</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.addRow}>
          <TextInput
            value={manualInput}
            onChangeText={setManualInput}
            placeholder="Dopsat vlastní položku (káva, ubrousky...)"
            placeholderTextColor={colors.textSecondary}
            style={styles.addInput}
            returnKeyType="done"
            onSubmitEditing={handleAddManual}
          />
          <Pressable
            onPress={handleAddManual}
            disabled={manualInput.trim().length === 0}
            style={({ pressed }) => [
              styles.addSubmitBtn,
              manualInput.trim().length === 0 && styles.addSubmitDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Plus size={20} color={colors.white} strokeWidth={2.5} />
          </Pressable>
        </View>

        {isEmpty ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>
              <ShoppingBag size={28} color={colors.primary} strokeWidth={1.8} />
            </View>
            <Text style={styles.emptyTitle}>Seznam je prázdný</Text>
            <Text style={styles.emptySubtitle}>
              Přidej si recepty do plánu a suroviny se tu samy sečtou podle uliček, nebo si nahoře připiš cokoliv ručně.
            </Text>
            <Pressable
              onPress={() => router.navigate('/' as any)}
              style={({ pressed }) => [
                styles.emptyBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.emptyBtnText}>Prohlédnout recepty</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {manualItems.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Vlastní položky</Text>
                  <Text style={styles.sectionCount}>
                    {manualItems.length - checkedManualCount} zbývá
                  </Text>
                </View>

                <View style={styles.listCard}>
                  {manualItems.map((item, idx) => {
                    const isLast = idx === manualItems.length - 1;
                    return (
                      <View
                        key={item.id}
                        style={[
                          styles.manualRow,
                          !isLast && styles.rowBorder,
                        ]}
                      >
                        <Pressable
                          onPress={() => toggleManualItem(item.id)}
                          style={styles.manualCheckArea}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              item.checked && styles.checkboxDone,
                            ]}
                          >
                            {item.checked && (
                              <Check
                                size={13}
                                color={colors.white}
                                strokeWidth={3}
                              />
                            )}
                          </View>
                          <Text
                            style={[
                              styles.itemName,
                              item.checked && styles.itemChecked,
                            ]}
                          >
                            {item.label}
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => removeManualItem(item.id)}
                          hitSlop={8}
                          style={({ pressed }) => [
                            styles.manualDeleteBtn,
                            pressed && styles.pressed,
                          ]}
                        >
                          <Trash2 size={15} color={colors.textSecondary} />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {summary.sections.map((section) => {
              const remainingInAisle = section.items.filter(
                (item) => !item.checked
              ).length;

              return (
                <View key={section.aisle} style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>{section.title}</Text>
                    <Text style={styles.sectionCount}>
                      {remainingInAisle === 0
                        ? 'Hotovo'
                        : `${remainingInAisle} zbývá`}
                    </Text>
                  </View>

                  <View style={styles.listCard}>
                    {section.items.map((item, idx) => {
                      const isLast = idx === section.items.length - 1;
                      return (
                        <Pressable
                          key={item.ingredientId}
                          onPress={() =>
                            toggleIngredientChecked(item.ingredientId)
                          }
                          style={[
                            styles.row,
                            !isLast && styles.rowBorder,
                            item.checked && styles.rowDone,
                          ]}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              item.checked && styles.checkboxDone,
                            ]}
                          >
                            {item.checked && (
                              <Check
                                size={13}
                                color={colors.white}
                                strokeWidth={3}
                              />
                            )}
                          </View>

                          <View style={styles.itemInfo}>
                            <Text
                              style={[
                                styles.itemName,
                                item.checked && styles.itemChecked,
                              ]}
                            >
                              {item.name}
                            </Text>
                            <Text style={styles.fromRecipes} numberOfLines={1}>
                              {item.fromRecipes.join(' · ')}
                            </Text>
                          </View>

                          <View style={styles.amountCol}>
                            <Text
                              style={[
                                styles.itemAmount,
                                item.checked && styles.itemChecked,
                              ]}
                            >
                              {item.formattedAmount}
                            </Text>
                            <Text style={styles.itemPrice}>
                              ~{item.estimatedPrice} Kč
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            {summary.pantryStaples.length > 0 && (
              <View style={styles.pantryCard}>
                <Pressable
                  onPress={() => setPantryExpanded((prev) => !prev)}
                  style={styles.pantryHeader}
                >
                  <View style={styles.pantryHeaderLeft}>
                    <Text style={styles.pantryTitle}>
                      Základ spíže ({summary.pantryStaples.length})
                    </Text>
                    <Text style={styles.pantrySubtitle}>
                      Pravděpodobně máš doma — ťukni pro kontrolu
                    </Text>
                  </View>
                  {pantryExpanded ? (
                    <ChevronUp size={18} color={colors.textSecondary} />
                  ) : (
                    <ChevronDown size={18} color={colors.textSecondary} />
                  )}
                </Pressable>

                {pantryExpanded && (
                  <View style={styles.pantryBody}>
                    {summary.pantryStaples.map((item, idx) => {
                      const isLast = idx === summary.pantryStaples.length - 1;
                      return (
                        <Pressable
                          key={item.ingredientId}
                          onPress={() =>
                            toggleIngredientChecked(item.ingredientId)
                          }
                          style={[
                            styles.pantryRow,
                            !isLast && styles.rowBorder,
                          ]}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              item.checked && styles.checkboxDone,
                            ]}
                          >
                            {item.checked && (
                              <Check
                                size={13}
                                color={colors.white}
                                strokeWidth={3}
                              />
                            )}
                          </View>
                          <Text
                            style={[
                              styles.pantryItemName,
                              item.checked && styles.itemChecked,
                            ]}
                          >
                            {item.name}
                          </Text>
                          <Text style={styles.pantryItemAmount}>
                            {item.formattedAmount}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            )}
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
    alignItems: 'center',
  },
  titleBlock: {
    gap: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  addRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  addInput: {
    flex: 1,
    height: 46,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  addSubmitBtn: {
    width: 46,
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSubmitDisabled: {
    opacity: 0.4,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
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
  section: {
    gap: spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowDone: {
    backgroundColor: '#FAF9F6',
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
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemChecked: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  fromRecipes: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  amountCol: {
    alignItems: 'flex-end',
    gap: 1,
  },
  itemAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  itemPrice: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.md + 2,
    paddingRight: spacing.sm,
  },
  manualCheckArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  manualDeleteBtn: {
    padding: spacing.sm,
  },
  pantryCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  pantryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md + 2,
  },
  pantryHeaderLeft: {
    flex: 1,
    gap: 2,
  },
  pantryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pantrySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  pantryBody: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pantryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 4,
  },
  pantryItemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pantryItemAmount: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
