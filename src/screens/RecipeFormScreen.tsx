import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { FieldGroup } from '@/components/molecules/FieldGroup';
import { FilterChip } from '@/components/molecules/FilterChip';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { EmptyState } from '@/components/organisms/EmptyState';
import { AppLayout } from '@/components/templates/AppLayout';
import type { RecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { selectPersonalRecipes, useRecipesStore } from '@/store/useRecipesStore';
import type { Category, Difficulty } from '@/types';
import { createLocalId } from '@/utils/createLocalId';
import { categoryLabels, difficultyLabels } from '@/utils/recipeFilters';
import {
  createIngredientDraft,
  createRecipeForm,
  createStepDraft,
  toRecipeInput,
  validateRecipeForm,
  type RecipeFormErrors,
  type RecipeFormValues,
} from '@/utils/recipeForm';

type Props = NativeStackScreenProps<RecipesStackParamList, 'RecipeForm'>;
type TextKey = 'title' | 'description' | 'prepTime' | 'cookTime';
type IngredientKey = 'name' | 'quantity' | 'unit';

const categories: Category[] = ['breakfast', 'lunch', 'dinner', 'dessert', 'snack', 'other'];
const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

export function RecipeFormScreen({ navigation, route }: Props) {
  const recipeId = route.params?.recipeId;
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const { personal, createRecipe, updateRecipe } = useRecipesStore(
    useShallow((state) => ({
      personal: selectPersonalRecipes(state, userId),
      createRecipe: state.createRecipe,
      updateRecipe: state.updateRecipe,
    })),
  );
  const existing = personal.find((recipe) => recipe.id === recipeId);
  const [values, setValues] = useState(() => createRecipeForm(createLocalId, existing));
  const [errors, setErrors] = useState<RecipeFormErrors>({});

  const change = (update: (current: RecipeFormValues) => RecipeFormValues) => {
    setValues(update);
    setErrors({});
  };
  const changeText = (key: TextKey, text: string) =>
    change((current) => ({ ...current, [key]: text }));
  const changeIngredient = (id: string, key: IngredientKey, text: string) =>
    change((current) => ({
      ...current,
      ingredients: current.ingredients.map((item) => item.id === id ? { ...item, [key]: text } : item),
    }));
  const save = () => {
    const nextErrors = validateRecipeForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (userId.length === 0) {
      setErrors({ form: 'Connecte-toi pour enregistrer une recette.' });
      return;
    }
    try {
      const input = toRecipeInput(values, userId, new Date().toISOString());
      if (recipeId === undefined) {
        createRecipe(userId, input);
      } else if (!updateRecipe(userId, recipeId, input)) {
        setErrors({ form: 'Cette recette est introuvable.' });
        return;
      }
      navigation.goBack();
    } catch {
      setErrors({ form: 'Enregistrement impossible. Vérifie les champs et réessaie.' });
    }
  };

  return (
    <AppLayout
      title={recipeId === undefined ? 'Créer une recette' : 'Modifier la recette'}
      headerAction={{ label: 'Retour', onPress: () => navigation.goBack() }}>
      {recipeId !== undefined && existing === undefined ? (
        <EmptyState title="Recette introuvable" message="Cette recette ne peut pas être modifiée." />
      ) : (
        <>
          <FieldGroup label="Titre" value={values.title} error={errors.title} onChangeText={(text) => changeText('title', text)} />
          <FieldGroup
            label="Description"
            value={values.description}
            error={errors.description}
            onChangeText={(text) => changeText('description', text)}
            multiline
          />
          <SectionHeading title="Catégorie" />
          <View style={styles.row}>
            {categories.map((category) => (
              <FilterChip
                key={category}
                label={categoryLabels[category]}
                selected={values.category === category}
                onPress={() => change((current) => ({ ...current, category }))}
              />
            ))}
          </View>
          <SectionHeading title="Difficulté" />
          <View style={styles.row}>
            {difficulties.map((difficulty) => (
              <FilterChip
                key={difficulty}
                label={difficultyLabels[difficulty]}
                selected={values.difficulty === difficulty}
                onPress={() => change((current) => ({ ...current, difficulty }))}
              />
            ))}
          </View>
          <FieldGroup
            label="Préparation en minutes"
            value={values.prepTime}
            keyboardType="number-pad"
            error={errors.prepTime}
            onChangeText={(text) => changeText('prepTime', text)}
          />
          <FieldGroup
            label="Cuisson en minutes"
            value={values.cookTime}
            keyboardType="number-pad"
            error={errors.cookTime}
            onChangeText={(text) => changeText('cookTime', text)}
          />
          <SectionHeading title="Ingrédients" detail="Quantités pour 2 personnes." />
          {errors.ingredients ? <AppText accessibilityRole="alert">{errors.ingredients}</AppText> : null}
          {values.ingredients.map((item, index) => (
            <View key={item.id} style={styles.block}>
              <AppText>Ingrédient {index + 1}</AppText>
              <FieldGroup
                label="Nom de l’ingrédient"
                value={item.name}
                error={errors[`${item.id}:name`]}
                onChangeText={(text) => changeIngredient(item.id, 'name', text)}
              />
              <FieldGroup
                label="Quantité"
                value={item.quantity}
                keyboardType="decimal-pad"
                error={errors[`${item.id}:quantity`]}
                onChangeText={(text) => changeIngredient(item.id, 'quantity', text)}
              />
              <FieldGroup
                label="Unité"
                value={item.unit}
                placeholder="g, ml, pièce…"
                error={errors[`${item.id}:unit`]}
                onChangeText={(text) => changeIngredient(item.id, 'unit', text)}
              />
              <AppButton
                title="Retirer cet ingrédient"
                variant="secondary"
                disabled={values.ingredients.length <= 1}
                onPress={() => change((current) => ({
                  ...current,
                  ingredients: current.ingredients.filter((entry) => entry.id !== item.id),
                }))}
              />
            </View>
          ))}
          <AppButton
            title="Ajouter un ingrédient"
            variant="secondary"
            onPress={() => change((current) => ({
              ...current,
              ingredients: [...current.ingredients, createIngredientDraft(createLocalId)],
            }))}
          />
          <SectionHeading title="Étapes de préparation" />
          {errors.instructions ? <AppText accessibilityRole="alert">{errors.instructions}</AppText> : null}
          {values.instructions.map((step, index) => (
            <View key={step.id} style={styles.block}>
              <FieldGroup
                label={`Étape ${index + 1}`}
                value={step.text}
                multiline
                error={errors[`${step.id}:text`]}
                onChangeText={(text) => change((current) => ({
                  ...current,
                  instructions: current.instructions.map((entry) =>
                    entry.id === step.id ? { ...entry, text } : entry,
                  ),
                }))}
              />
              <AppButton
                title="Retirer cette étape"
                variant="secondary"
                disabled={values.instructions.length <= 1}
                onPress={() => change((current) => ({
                  ...current,
                  instructions: current.instructions.filter((entry) => entry.id !== step.id),
                }))}
              />
            </View>
          ))}
          <AppButton
            title="Ajouter une étape"
            variant="secondary"
            onPress={() => change((current) => ({
              ...current,
              instructions: [...current.instructions, createStepDraft(createLocalId)],
            }))}
          />
          {errors.form ? <AppText accessibilityRole="alert">{errors.form}</AppText> : null}
          <AppButton title="Enregistrer la recette" onPress={save} />
        </>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  block: {
    gap: 10,
  },
});
