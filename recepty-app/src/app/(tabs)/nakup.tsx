import { useRouter } from 'expo-router';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  Lock,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Undo2,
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
import { AppHeader } from '../../components/AppHeader';
import { INGREDIENTS_MAP, RECIPES_MAP } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { BRAND } from '../../theme/brand';
import { colors, radii, spacing } from '../../theme/tokens';
import { buildShoppingSummary } from '../../utils/shoppingEngine';

function formatItemsCount(count: number): string {
  if (count === 1) return '1 položka';
  if (count >= 2 && count <= 4) return `${count} položky`;
  return `${count} položek`;
}

export default function ShoppingScreen() {
  const router = useRouter();
  const plan = useAppStore((s) => s.plan);
  const isPro = useAppStore((s) => s.isPro);
  const checkedIngredientIds = useAppStore((s) => s.checkedIngredientIds);
  const ownedIngredientIds = useAppStore((s) => s.ownedIngredientIds);
  const manualItems = useAppStore((s) => s.manualItems);
  const toggleIngredientChecked = useAppStore((s) => s.toggleIngredientChecked);
  const toggleIngredientOwned = useAppStore((s) => s.toggleIngredientOwned);
  const addManualItem = useAppStore((s) => s.addManualItem);
  const toggleManualItem = useAppStore((s) => s.toggleManualItem);
  const removeManualItem = useAppStore((s) => s.removeManualItem);
  const clearCheckedItems = useAppStore((s) => s.clearCheckedItems);
  const openPaywall = useAppStore((s) => s.openPaywall);

  const [manualInput, setManualInput] = useState('');
  const [ownedExpanded, setOwnedExpanded] = useState(false);
  const [pantryExpanded, setPantryExpanded] = useState(false);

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

  const hasPlanItems =
    summary.sections.length > 0 ||
    summary.ownedItems.length > 0 ||
    summary.pantryStaples.length > 0;

  const isEmpty = !hasPlanItems && manualItems.length === 0;

  if (!isPro) {
    return (
      <View style={styles.screen}>
        <AppHeader
          title="Nákupní seznam"
          subtitle={
            totalRegularCount > 0
              ? `${formatItemsCount(totalRegularCount)} připraveno k odemčení`
              : `${BRAND.name} PRO funkce`
          }
        />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {totalRegularCount > 0 && (
            <View style={styles.costCard}>
              <View style={styles.costCol}>
                <Text style={styles.costLabel}>Připraveno</Text>
                <Text style={styles.costPrimary}>
                  {formatItemsCount(totalRegularCount)}
                </Text>
              </View>

              <View style={styles.costDivider} />

              <View style={styles.costCol}>
                <Text style={styles.costLabel}>Uliček</Text>
                <Text style={styles.costPrimary}>
                  {summary.sections.length}
                </Text>
              </View>

              <View style={styles.costDivider} />

              <View style={styles.costCol}>
                <Text style={styles.costLabel}>Na pokladně</Text>
                <Text style={[styles.costPrimary, { color: colors.primary }]}>
                  ~{summary.totalEstimatedCost} Kč
                </Text>
              </View>
            </View>
          )}

          <View style={styles.lockCard}>
            <View style={styles.lockIconWrap}>
              <Lock size={26} color={colors.primary} strokeWidth={2} />
            </View>

            <Text style={styles.lockTitle}>
              {totalRegularCount > 0
                ? 'Tvůj seznam je spočítaný'
                : 'Chytrý nákupní seznam'}
            </Text>

            <Text style={styles.lockSubtitle}>
              {totalRegularCount > 0
                ? `Sečetli jsme suroviny do celých balení a seřadili je do ${summary.sections.length} uliček. Odemkni PRO a vyraz na nákup.`
                : 'Jakmile si naklikáš recepty na týden, suroviny se tu samy sečtou podle uliček i reálných balení na pokladně.'}
            </Text>

            {summary.sections.length > 0 && (
              <View style={styles.previewList}>
                {summary.sections.slice(0, 3).map((section) => (
                  <View key={section.aisle} style={styles.previewRow}>
                    <Text style={styles.previewAisle}>{section.title}</Text>
                    <View style={styles.previewBadge}>
                      <Lock size={11} color={colors.textSecondary} />
                      <Text style={styles.previewCount}>
                        {formatItemsCount(section.items.length)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <Pressable
              onPress={() => openPaywall('shopping')}
              style={({ pressed }) => [
                styles.unlockBtn,
                pressed && styles.pressed,
              ]}
            >
              <Sparkles size={17} color={colors.white} strokeWidth={2.3} />
              <Text style={styles.unlockBtnText}>
                Vyzkoušet 7 dní zdarma
              </Text>
            </Pressable>

            <Text style={styles.lockPriceNote}>
              Poté 399 Kč / rok (~33 Kč měsíčně) · zrušíš kdykoliv
            </Text>

            {totalRegularCount === 0 && (
              <Pressable
                onPress={() => router.navigate('/' as any)}
                style={({ pressed }) => [
                  styles.secondaryLinkBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.secondaryLinkText}>
                  Nejdřív vybrat první recept zdarma
                </Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Nákupní seznam"
        subtitle={
          totalCount > 0
            ? `${totalCheckedCount} z ${totalCount} v košíku`
            : undefined
        }
        rightSlot={
          hasAnyChecked ? (
            <Pressable
              onPress={confirmResetChecked}
              hitSlop={8}
              style={({ pressed }) => [
                styles.resetBtn,
                pressed && styles.pressed,
              ]}
            >
              <RotateCcw size={13} color={colors.white} />
              <Text style={styles.resetBtnText}>Vyčistit</Text>
            </Pressable>
          ) : undefined
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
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
              Přidej si recepty do plánu a suroviny se tu samy sečtou podle uliček i reálných balení, nebo si nahoře připiš cokoliv ručně.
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
            {hasPlanItems && (
              <View style={styles.costCard}>
                <View style={styles.costCol}>
                  <Text style={styles.costLabel}>Odhad na pokladně</Text>
                  <Text style={styles.costPrimary}>
                    ~{summary.totalEstimatedCost} Kč
                  </Text>
                </View>

                <View style={styles.costDivider} />

                <View style={styles.costCol}>
                  <Text style={styles.costLabel}>Spotřeba v jídlech</Text>
                  <Text style={styles.costSecondary}>
                    ~{summary.totalConsumptionCost} Kč
                  </Text>
                </View>

                {summary.savedByOwnedCost > 0 && (
                  <>
                    <View style={styles.costDivider} />
                    <View style={styles.costCol}>
                      <Text style={styles.costLabel}>Mám doma</Text>
                      <Text style={styles.costSaved}>
                        −{summary.savedByOwnedCost} Kč
                      </Text>
                    </View>
                  </>
                )}
              </View>
            )}

            {summary.sections.length > 0 && (
              <Text style={styles.hintLine}>
                Ťuknutím na domeček vpravo vyřadíš z rozpočtu věci, které už máš doma.
              </Text>
            )}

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
                            styles.actionIconBtn,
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
                      const showNeededSub =
                        item.packagesCount !== undefined &&
                        item.buyAmount > item.totalAmount;

                      return (
                        <View
                          key={item.ingredientId}
                          style={[
                            styles.rowWrap,
                            !isLast && styles.rowBorder,
                            item.checked && styles.rowDone,
                          ]}
                        >
                          <Pressable
                            onPress={() =>
                              toggleIngredientChecked(item.ingredientId)
                            }
                            style={styles.rowMain}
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
                              <Text
                                style={styles.fromRecipes}
                                numberOfLines={1}
                              >
                                {showNeededSub
                                  ? `potřebuješ ${item.formattedAmount} · ${item.fromRecipes.join(', ')}`
                                  : item.fromRecipes.join(' · ')}
                              </Text>
                            </View>

                            <View style={styles.amountCol}>
                              <Text
                                style={[
                                  styles.itemAmount,
                                  item.checked && styles.itemChecked,
                                ]}
                              >
                                {item.formattedBuyAmount}
                              </Text>
                              <Text style={styles.itemPrice}>
                                ~{item.estimatedPrice} Kč
                              </Text>
                            </View>
                          </Pressable>

                          <Pressable
                            onPress={() =>
                              toggleIngredientOwned(item.ingredientId)
                            }
                            hitSlop={6}
                            accessibilityLabel="Mám doma"
                            style={({ pressed }) => [
                              styles.homeBtn,
                              pressed && styles.pressed,
                            ]}
                          >
                            <Home size={15} color={colors.textSecondary} />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            {summary.ownedItems.length > 0 && (
              <View style={styles.ownedCard}>
                <Pressable
                  onPress={() => setOwnedExpanded((prev) => !prev)}
                  style={styles.collapsibleHeader}
                >
                  <View style={styles.collapsibleHeaderLeft}>
                    <View style={styles.ownedTitleRow}>
                      <Home size={14} color={colors.success} />
                      <Text style={styles.ownedTitle}>
                        Mám doma ({summary.ownedItems.length})
                      </Text>
                    </View>
                    <Text style={styles.collapsibleSubtitle}>
                      Odečteno z pokladny: −{summary.savedByOwnedCost} Kč
                    </Text>
                  </View>
                  {ownedExpanded ? (
                    <ChevronUp size={18} color={colors.textSecondary} />
                  ) : (
                    <ChevronDown size={18} color={colors.textSecondary} />
                  )}
                </Pressable>

                {ownedExpanded && (
                  <View style={styles.collapsibleBody}>
                    {summary.ownedItems.map((item, idx) => {
                      const isLast = idx === summary.ownedItems.length - 1;
                      return (
                        <View
                          key={item.ingredientId}
                          style={[
                            styles.ownedRow,
                            !isLast && styles.rowBorder,
                          ]}
                        >
                          <View style={styles.itemInfo}>
                            <Text style={styles.ownedItemName}>{item.name}</Text>
                            <Text style={styles.fromRecipes}>
                              potřebuješ {item.formattedAmount} (ušetřeno ~
                              {item.estimatedPrice} Kč)
                            </Text>
                          </View>

                          <Pressable
                            onPress={() =>
                              toggleIngredientOwned(item.ingredientId)
                            }
                            hitSlop={8}
                            style={({ pressed }) => [
                              styles.restoreBtn,
                              pressed && styles.pressed,
                            ]}
                          >
                            <Undo2 size={13} color={colors.primary} />
                            <Text style={styles.restoreBtnText}>Koupit</Text>
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            )}

            {summary.pantryStaples.length > 0 && (
              <View style={styles.pantryCard}>
                <Pressable
                  onPress={() => setPantryExpanded((prev) => !prev)}
                  style={styles.collapsibleHeader}
                >
                  <View style={styles.collapsibleHeaderLeft}>
                    <Text style={styles.pantryTitle}>
                      Základ spíže ({summary.pantryStaples.length})
                    </Text>
                    <Text style={styles.collapsibleSubtitle}>
                      Sůl, pepř, koření, olej — ťukni pro kontrolu
                    </Text>
                  </View>
                  {pantryExpanded ? (
                    <ChevronUp size={18} color={colors.textSecondary} />
                  ) : (
                    <ChevronDown size={18} color={colors.textSecondary} />
                  )}
                </Pressable>

                {pantryExpanded && (
                  <View style={styles.collapsibleBody}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  pressed: {
    opacity: 0.72,
  },
  lockCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  lockIconWrap: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  lockSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  previewList: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
  },
  previewAisle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  previewCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  unlockBtn: {
    width: '100%',
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  unlockBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.white,
  },
  lockPriceNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: -spacing.xs,
  },
  secondaryLinkBtn: {
    paddingVertical: spacing.xs,
  },
  secondaryLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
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
  costCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  costCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  costLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  costPrimary: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  costSecondary: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  costSaved: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.success,
  },
  costDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  hintLine: {
    fontSize: 12,
    color: colors.textSecondary,
    paddingHorizontal: 2,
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
    marginTop: spacing.xs,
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
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.sm,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md + 2,
    paddingRight: spacing.sm,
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
  homeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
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
  actionIconBtn: {
    padding: spacing.sm,
  },
  ownedCard: {
    backgroundColor: '#EDF7F0',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: '#CBE7D3',
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  ownedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ownedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.success,
  },
  ownedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 4,
  },
  ownedItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.primarySoft,
  },
  restoreBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  pantryCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  collapsibleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md + 2,
  },
  collapsibleHeaderLeft: {
    flex: 1,
    gap: 2,
  },
  collapsibleSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  collapsibleBody: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pantryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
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
