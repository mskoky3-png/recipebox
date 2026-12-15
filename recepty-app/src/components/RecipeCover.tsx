import { Utensils } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { RECIPE_IMAGES } from '../data/recipeImages';
import { colors } from '../theme/tokens';

interface RecipeCoverProps {
  recipeId: string;
  imageKey: string;
  height: number;
  iconSize?: number;
  children?: ReactNode;
}

const COVER_TINTS = ['#F5E6DF', '#EDE8DF', '#E7ECE6', '#F2E9DB'];

function getCoverTint(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COVER_TINTS[Math.abs(hash) % COVER_TINTS.length];
}

export function RecipeCover({
  recipeId,
  imageKey,
  height,
  iconSize = 28,
  children,
}: RecipeCoverProps) {
  const imageSource = RECIPE_IMAGES[imageKey];
  const tint = getCoverTint(recipeId);

  return (
    <View style={[styles.cover, { height, backgroundColor: tint }]}>
      {imageSource ? (
        <>
          <Image
            source={imageSource}
            style={[styles.image, { height }]}
            resizeMode="cover"
          />
          <View style={styles.scrim} pointerEvents="none" />
        </>
      ) : (
        <View style={styles.placeholder}>
          <Utensils size={iconSize} color={colors.primary} strokeWidth={1.6} />
        </View>
      )}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(28, 25, 23, 0.14)',
  },
});
