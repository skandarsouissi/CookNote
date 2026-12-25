import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppIcon, type AppIconName } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { TextField } from '@/components/atoms/TextField';
import { FilterChip } from '@/components/molecules/FilterChip';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { EmptyState } from '@/components/organisms/EmptyState';
import { ErrorState } from '@/components/organisms/ErrorState';
import { LoadingState } from '@/components/organisms/LoadingState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTheme } from '@/hooks/useTheme';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Category, Difficulty } from '@/types';
import {
  categoryLabels,
  difficultyLabels,
  filterRecipes,
  getDailyRecipe,
} from '@/utils/recipeFilters';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

const categories: Category[] = ['breakfast', 'lunch', 'dinner', 'dessert', 'snack', 'other'];
const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
const durations = [15, 30, 60];
const categoryIcons: Record<Category, AppIconName> = {
  breakfast: 'clock', lunch: 'leaf', dinner: 'recipes', dessert: 'heart', snack: 'shopping', other: 'journal',
};

export function DiscoverScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { catalog, status, error, loadRecipes, retry, drawRandomRecipe } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      status: state.status,
      error: state.error,
      loadRecipes: state.loadRecipes,
      retry: state.retry,
      drawRandomRecipe: state.drawRandomRecipe,
    })),
  );
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 400);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [maxMinutes, setMaxMinutes] = useState<number | null>(null);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [drawError, setDrawError] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const isFiltering = query.trim().length > 0 || difficulty !== null || maxMinutes !== null;

  useEffect(() => {
    if (status === 'idle') {
      loadRecipes();
    }
  }, [status, loadRecipes]);

  const featured = catalog.find((recipe) => recipe.id === featuredId) ?? getDailyRecipe(catalog);
  const results = useMemo(
    () => filterRecipes(catalog, { query: debouncedQuery, category: null, difficulty, maxMinutes }),
    [catalog, debouncedQuery, difficulty, maxMinutes],
  );

  const drawAnother = async () => {
    setDrawing(true);
    setDrawError(false);
    try {
      const recipe = await drawRandomRecipe(featured?.id);
      setFeaturedId(recipe.id);
    } catch {
      setDrawError(true);
    } finally {
      setDrawing(false);
    }
  };

  const openRecipe = (recipeId: string) => navigation.navigate('RecipeDetails', { recipeId });
  const resetFilters = () => {
    setQuery('');
    setDifficulty(null);
    setMaxMinutes(null);
  };

  return (
    <AppLayout title="Découvrir" showHeader={false}>
      <View style={styles.intro}>
        <AppText variant="caption" style={{ color: theme.colors.accent }}>LE CARNET DE CUISINE</AppText>
        <AppText variant="display" accessibilityRole="header">Découvrir</AppText>
        <AppText variant="caption">Des idées gourmandes pour chaque envie.</AppText>
      </View>
      {status === 'idle' || status === 'loading' ? (
        <LoadingState message="Chargement des recettes…" />
      ) : status === 'error' ? (
        <ErrorState
          message={error ?? 'Une erreur est survenue.'}
          onRetry={retry}
        />
      ) : catalog.length === 0 ? (
        <EmptyState
          title="Catalogue vide"
          message="Aucune recette n’est disponible pour le moment."
          actionLabel="Réessayer"
          onActionPress={retry}
        />
      ) : (
        <>
          <View style={styles.section}>
            <View style={styles.searchRow}>
              <View style={[styles.searchIcon, { backgroundColor: theme.colors.soft }]}>
                <AppIcon name="search" color={theme.colors.primary} size={21} />
              </View>
              <View style={styles.searchField}>
                <TextField accessibilityLabel="Rechercher une recette ou un ingrédient"
                  placeholder="Titre ou ingrédient" value={query} onChangeText={setQuery} />
              </View>
            </View>
            <AppButton title={showFilters ? 'Masquer les filtres' : 'Afficher les filtres'}
              icon="filter" variant="secondary" onPress={() => setShowFilters(!showFilters)} />
            {showFilters ? <>
              <AppText variant="label">Difficulté</AppText>
              <View style={styles.chips}>
                <FilterChip label="Toutes" selected={difficulty === null} onPress={() => setDifficulty(null)} />
                {difficulties.map((item) => <FilterChip key={item} label={difficultyLabels[item]}
                  selected={difficulty === item} onPress={() => setDifficulty(item)} />)}
              </View>
              <AppText variant="label">Durée totale maximale</AppText>
              <View style={styles.chips}>
                <FilterChip label="Sans limite" selected={maxMinutes === null} onPress={() => setMaxMinutes(null)} />
                {durations.map((minutes) => <FilterChip key={minutes} label={`${minutes} min`}
                  selected={maxMinutes === minutes} onPress={() => setMaxMinutes(minutes)} />)}
              </View>
            </> : null}
            {isFiltering ? <AppButton title="Effacer les filtres" variant="secondary" onPress={resetFilters} /> : null}
          </View>
          {!isFiltering && featured ? (
            <View style={styles.section}>
              <SectionHeading title="Recette du jour" />
              <RecipeCard recipe={featured} featured onPress={() => openRecipe(featured.id)} />
              <AppButton
                title={drawing ? 'Tirage en cours…' : 'Tirer une autre recette'}
                disabled={drawing}
                variant="secondary"
                onPress={drawAnother}
              />
              {drawError ? (
                <ErrorState
                  title="Tirage impossible"
                  message="La recette n’a pas pu être tirée."
                  onRetry={drawAnother}
                />
              ) : null}
            </View>
          ) : null}

          {!isFiltering ? <View style={styles.section}>
            <SectionHeading title="Catégories" />
            <View style={styles.grid}>
              {categories
                .filter((item) => catalog.some((recipe) => recipe.category === item))
                .map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    onPress={() => navigation.navigate('CategoryRecipes', { category: item })}
                    style={[
                      styles.category,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.border,
                      },
                    ]}>
                    <AppIcon name={categoryIcons[item]} color={theme.colors.primary} size={25} />
                    <AppText variant="label">{categoryLabels[item]}</AppText>
                  </Pressable>
                ))}
            </View>
          </View> : null}

          <View style={styles.section}>
            <SectionHeading title="Recettes" detail={`${results.length} résultat(s)`} />
            {results.length === 0 ? (
              <EmptyState
                title="Aucune recette"
                message="Modifie ta recherche ou efface les filtres."
                actionLabel="Effacer les filtres"
                onActionPress={resetFilters}
              />
            ) : (
              results.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onPress={() => openRecipe(recipe.id)}
                />
              ))
            )}
          </View>
        </>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 4, paddingTop: 8 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchIcon: { width: 46, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  searchField: { flex: 1 },
  section: {
    gap: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  category: {
    alignItems: 'flex-start',
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 88,
    padding: 14,
    gap: 8,
    width: '48%',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
