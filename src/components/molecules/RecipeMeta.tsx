import { StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';
import type { Difficulty } from '@/types';
import { difficultyLabels } from '@/utils/recipeFilters';

interface RecipeMetaProps {
  durationMinutes: number;
  difficulty: Difficulty;
}

export function RecipeMeta({ durationMinutes, difficulty }: RecipeMetaProps) {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View style={styles.item}>
        <AppIcon name="clock" color={theme.colors.mutedText} size={16} />
        <AppText variant="caption">{durationMinutes} min</AppText>
      </View>
      <View style={[styles.dot, { backgroundColor: theme.colors.border }]} />
      <AppText variant="caption">{difficultyLabels[difficulty]}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  item: { alignItems: 'center', flexDirection: 'row', gap: 5 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
