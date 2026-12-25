import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppIcon } from '@/components/atoms/AppIcon';
import { SurfaceCard } from '@/components/atoms/SurfaceCard';
import { useTheme } from '@/hooks/useTheme';
import { AppText } from '@/components/atoms/AppText';
import { RecipeMeta } from '@/components/molecules/RecipeMeta';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { EmptyState } from '@/components/organisms/EmptyState';
import { ErrorState } from '@/components/organisms/ErrorState';
import { LoadingState } from '@/components/organisms/LoadingState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectPersonalRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { recipeImages } from '@/utils/recipeImages';
import { BASE_SERVINGS, formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

interface RecipeDetailsScreenProps {
  recipeId: string;
  onBack: () => void;
}

export function RecipeDetailsScreen({ recipeId, onBack }: RecipeDetailsScreenProps) {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const { catalog, personal, status, loadRecipes, retry, error } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      personal: selectPersonalRecipes(state, userId),
      status: state.status,
      loadRecipes: state.loadRecipes,
      retry: state.retry,
      error: state.error,
    })),
  );
  const { isFavorite, toggleFavorite } = useFavoritesStore(
    useShallow((state) => ({
      isFavorite: selectFavoriteIds(state, userId).includes(recipeId),
      toggleFavorite: state.toggleFavorite,
    })),
  );
  const addIngredient = useShoppingStore((state) => state.addIngredient);
  const [servings, setServings] = useState(BASE_SERVINGS);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (status === 'idle') {
      loadRecipes();
    }
  }, [status, loadRecipes]);

  const recipe = personal.find((item) => item.id === recipeId) ??
    catalog.find((item) => item.id === recipeId);
  const image = recipeImages[recipeId];

  const changeServings = (next: number) => {
    setServings(Math.max(1, Math.min(8, next)));
    setAdded(false);
  };

  const addToShopping = () => {
    if (recipe === undefined || userId.length === 0) {
      return;
    }
    recipe.ingredients.forEach((ingredient) => {
      addIngredient(userId, recipe, {
        ...ingredient,
        quantity: scaleQuantity(ingredient.quantity, servings),
      });
    });
    setAdded(true);
  };

  return (
    <AppLayout
      title={recipe?.title ?? 'Détail de la recette'}
      headerAction={{ label: 'Retour', onPress: onBack }}>
      {recipe === undefined && (status === 'idle' || status === 'loading') ? (
        <LoadingState message="Chargement de la recette…" />
      ) : recipe === undefined && status === 'error' ? (
        <ErrorState
          message={error ?? 'Une erreur est survenue.'}
          onRetry={retry}
        />
      ) : recipe === undefined ? (
        <EmptyState
          title="Recette introuvable"
          message="Cette recette n’est plus disponible."
          actionLabel="Retour"
          onActionPress={onBack}
        />
      ) : (
        <>
          {image === undefined ? null : <Image source={image} style={styles.image} resizeMode="cover" />}
          <AppText style={{ color: theme.colors.mutedText }}>{recipe.description}</AppText>
          <RecipeMeta
            difficulty={recipe.difficulty}
            durationMinutes={recipe.prepTimeMinutes + recipe.cookTimeMinutes}
          />
          <AppButton
            title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            icon="heart"
            variant="secondary"
            disabled={userId.length === 0}
            onPress={() => toggleFavorite(userId, recipe.id)}
          />
          <SectionHeading title="Portions" detail={`Quantités de référence pour ${BASE_SERVINGS} personnes`} />
          <SurfaceCard style={styles.row}>
            <AppButton
              title="−"
              variant="secondary"
              disabled={servings <= 1}
              onPress={() => changeServings(servings - 1)}
            />
            <AppText>{servings} personne{servings > 1 ? 's' : ''}</AppText>
            <AppButton
              title="+"
              variant="secondary"
              disabled={servings >= 8}
              onPress={() => changeServings(servings + 1)}
            />
          </SurfaceCard>
          <SectionHeading title="Ingrédients" />
          <SurfaceCard style={styles.list}>
            {recipe.ingredients.map((ingredient) => (
              <View key={ingredient.id} style={styles.ingredient}>
                <AppIcon name="leaf" color={theme.colors.primary} size={17} />
                <AppText style={styles.flex}>
                  {formatQuantity(scaleQuantity(ingredient.quantity, servings))} {ingredient.unit} {ingredient.name}
                </AppText>
              </View>
            ))}
          </SurfaceCard>
          <AppButton
            title="Ajouter à la liste de courses"
            icon="shopping"
            disabled={userId.length === 0}
            onPress={addToShopping}
          />
          {added ? <AppText accessibilityRole="alert">Ingrédients ajoutés aux courses.</AppText> : null}
          <SectionHeading title="Préparation" />
          {recipe.instructions.map((instruction, index) => (
            <View key={`${index}-${instruction}`} style={styles.step}>
              <View style={[styles.number, { backgroundColor: theme.colors.soft }]}>
                <AppText variant="label" style={{ color: theme.colors.primary }}>{index + 1}</AppText>
              </View>
              <AppText style={styles.flex}>{instruction}</AppText>
            </View>
          ))}
        </>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  image: {
    borderRadius: 14,
    height: 200,
    width: '100%',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  list: { gap: 12 },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  number: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
