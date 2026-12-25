import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { RecipeMeta } from './RecipeMeta';
import { useTheme } from '@/hooks/useTheme';
import type { Recipe } from '@/types';
import { recipeImages } from '@/utils/recipeImages';
import { categoryLabels } from '@/utils/recipeFilters';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  featured?: boolean;
}

export function RecipeCard({ recipe, onPress, featured = false }: RecipeCardProps) {
  const { theme } = useTheme();
  const image = recipeImages[recipe.id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${recipe.title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border,
          opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] },
      ]}>
      <View style={[styles.imageWrap, featured && styles.featuredImage, { backgroundColor: theme.colors.soft }]}>
        {image === undefined ? (
          <AppIcon name="leaf" color={theme.colors.primary} size={48} />
        ) : (
          <Image source={image} style={styles.image} resizeMode="cover" />
        )}
        {featured ? (
          <View style={[styles.badge, { backgroundColor: theme.colors.surface }]}>
            <AppIcon name="leaf" color={theme.colors.primary} size={15} />
            <AppText variant="label" style={{ color: theme.colors.primary }}>Sélection du jour</AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.content}>
        <AppText variant="caption" style={{ color: theme.colors.accent }}>{categoryLabels[recipe.category]}</AppText>
        <AppText variant={featured ? 'title' : 'heading'}>{recipe.title}</AppText>
        <RecipeMeta difficulty={recipe.difficulty} durationMinutes={recipe.prepTimeMinutes + recipe.cookTimeMinutes} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, overflow: 'hidden', elevation: 2,
    shadowColor: '#26382A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 8 },
  imageWrap: { height: 158, alignItems: 'center', justifyContent: 'center' },
  featuredImage: { height: 215 },
  image: { width: '100%', height: '100%' },
  badge: { position: 'absolute', left: 12, bottom: 12, flexDirection: 'row',
    alignItems: 'center', gap: 5, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 6 },
  content: { padding: 16, gap: 5 },
});
