import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { RecipeCard } from '@/components/molecules/RecipeCard';
import { EmptyState } from '@/components/organisms/EmptyState';
import { ErrorState } from '@/components/organisms/ErrorState';
import { LoadingState } from '@/components/organisms/LoadingState';
import { AppLayout } from '@/components/templates/AppLayout';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { categoryLabels } from '@/utils/recipeFilters';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

export function CategoryScreen({ navigation, route }: Props) {
  const { catalog, status, error, loadRecipes, retry } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      status: state.status,
      error: state.error,
      loadRecipes: state.loadRecipes,
      retry: state.retry,
    })),
  );
  useEffect(() => {
    if (status === 'idle') {
      loadRecipes();
    }
  }, [status, loadRecipes]);

  const recipes = catalog.filter((recipe) => recipe.category === route.params.category);
  return (
    <AppLayout
      title={categoryLabels[route.params.category]}
      headerAction={{ label: 'Retour', onPress: navigation.goBack }}>
      {status === 'idle' || status === 'loading' ? (
        <LoadingState message="Chargement des recettes…" />
      ) : status === 'error' ? (
        <ErrorState
          message={error ?? 'Une erreur est survenue.'}
          onRetry={retry}
        />
      ) : recipes.length === 0 ? (
        <EmptyState title="Aucune recette" message="Cette catégorie est encore vide." />
      ) : (
        recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            onPress={() => navigation.navigate('RecipeDetails', { recipeId: recipe.id })}
          />
        ))
      )}
    </AppLayout>
  );
}
