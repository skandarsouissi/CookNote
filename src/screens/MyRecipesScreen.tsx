import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { FilterChip } from '@/components/molecules/FilterChip';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { EmptyState } from '@/components/organisms/EmptyState';
import { ErrorState } from '@/components/organisms/ErrorState';
import { LoadingState } from '@/components/organisms/LoadingState';
import { AppLayout } from '@/components/templates/AppLayout';
import type { RecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectPersonalRecipes, useRecipesStore } from '@/store/useRecipesStore';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<RecipesStackParamList, 'MyRecipesHome'>;
type Segment = 'favorites' | 'personal';

export function MyRecipesScreen({ navigation }: Props) {
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const favorites = useFavoritesStore((state) => selectFavoriteIds(state, userId));
  const { catalog, personal, status, error, loadRecipes, retry, deleteRecipe } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      personal: selectPersonalRecipes(state, userId),
      status: state.status,
      error: state.error,
      loadRecipes: state.loadRecipes,
      retry: state.retry,
      deleteRecipe: state.deleteRecipe,
    })),
  );
  const [segment, setSegment] = useState<Segment>('favorites');

  useEffect(() => {
    if (status === 'idle' && segment === 'favorites') {
      loadRecipes();
    }
  }, [status, segment, loadRecipes]);

  const recipes = useMemo(() => {
    if (segment === 'personal') {
      return personal;
    }
    const ids = new Set(favorites);
    return [...catalog, ...personal].filter((recipe) => ids.has(recipe.id));
  }, [segment, catalog, personal, favorites]);

  const confirmDelete = (recipe: Recipe) => {
    Alert.alert('Supprimer la recette ?', `« ${recipe.title} » sera supprimée.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => deleteRecipe(userId, recipe.id),
      },
    ]);
  };

  return (
    <AppLayout title="Mes recettes" showHeader={false}>
      <AppText variant="display" accessibilityRole="header">Mes recettes</AppText>
      <AppText variant="caption">Tes favoris et tes créations, réunis au même endroit.</AppText>
      <View style={styles.row}>
        <FilterChip label="Favoris" selected={segment === 'favorites'} onPress={() => setSegment('favorites')} />
        <FilterChip label="Créées par moi" selected={segment === 'personal'} onPress={() => setSegment('personal')} />
      </View>
      <AppButton title="Créer une recette" icon="plus" onPress={() => navigation.navigate('RecipeForm')} />
      {segment === 'favorites' && (status === 'idle' || status === 'loading') ? (
        <LoadingState message="Chargement des favoris…" />
      ) : segment === 'favorites' && status === 'error' ? (
        <ErrorState
          message={error ?? 'Une erreur est survenue.'}
          onRetry={retry}
        />
      ) : recipes.length === 0 ? (
        <EmptyState
          title={segment === 'favorites' ? 'Aucun favori' : 'Aucune recette personnelle'}
          message={segment === 'favorites'
            ? 'Ajoute une recette aux favoris depuis son détail.'
            : 'Crée ta première recette avec le bouton ci-dessus.'}
        />
      ) : (
        recipes.map((recipe) => (
          <View key={recipe.id} style={styles.item}>
            <RecipeCard
              recipe={recipe}
              onPress={() => navigation.navigate('SavedRecipeDetails', { recipeId: recipe.id })}
            />
            {segment === 'personal' ? (
              <View style={styles.row}>
                <AppButton
                  title="Modifier"
                  variant="secondary"
                  onPress={() => navigation.navigate('RecipeForm', { recipeId: recipe.id })}
                />
                <AppButton title="Supprimer" variant="secondary" onPress={() => confirmDelete(recipe)} />
              </View>
            ) : null}
          </View>
        ))
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  item: {
    gap: 10,
  },
});
