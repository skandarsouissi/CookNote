import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import type { Difficulty } from '@/types';

export interface RecipeMetaProps {
  durationMinutes: number;
  difficulty: Difficulty;
}

const difficultyLabels: Record<Difficulty, string> = {
  easy: 'Facile',
  medium: 'Moyenne',
  hard: 'Difficile',
};

export function RecipeMeta({ durationMinutes, difficulty }: RecipeMetaProps) {
  return (
    <View style={styles.container}>
      <AppText variant="caption">{durationMinutes} min</AppText>
      <AppText variant="caption">•</AppText>
      <AppText variant="caption">{difficultyLabels[difficulty]}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});
