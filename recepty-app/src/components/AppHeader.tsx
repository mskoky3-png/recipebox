import { Utensils } from 'lucide-react-native';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND } from '../theme/brand';
import { colors, radii, spacing } from '../theme/tokens';

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  showBrandAsTitle?: boolean;
  rightSlot?: ReactNode;
  children?: ReactNode;
}

export function AppHeader({
  title,
  subtitle,
  showBrandAsTitle = false,
  rightSlot,
  children,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        { paddingTop: Math.max(insets.top, spacing.md) + spacing.xs },
      ]}
    >
      {showBrandAsTitle ? (
        <View style={styles.mainRow}>
          <View style={styles.brandTitleWrap}>
            <View style={styles.logoMark}>
              <Utensils size={17} color={colors.white} strokeWidth={2.3} />
            </View>
            <Text style={styles.brandTitle}>{BRAND.name}</Text>
          </View>
          {rightSlot}
        </View>
      ) : (
        <View style={styles.standardWrap}>
          <View style={styles.eyebrowRow}>
            <Utensils
              size={11}
              color="rgba(255, 255, 255, 0.85)"
              strokeWidth={2.4}
            />
            <Text style={styles.eyebrowText}>{BRAND.name}</Text>
          </View>

          <View style={styles.mainRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.screenTitle}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            {rightSlot}
          </View>
        </View>
      )}

      {children && <View style={styles.extraContent}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md + 2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brandTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.4,
  },
  standardWrap: {
    gap: 3,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.85)',
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  screenTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.88)',
  },
  extraContent: {
    marginTop: spacing.md,
  },
});
