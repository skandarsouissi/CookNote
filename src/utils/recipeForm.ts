import type { Category, Difficulty, Recipe } from '../types';

export interface IngredientDraft {
  id: string;
  name: string;
  quantity: string;
  unit: string;
}

export interface StepDraft {
  id: string;
  text: string;
}

export interface RecipeFormValues {
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  prepTime: string;
  cookTime: string;
  ingredients: IngredientDraft[];
  instructions: StepDraft[];
}

export type RecipeFormErrors = Record<string, string | undefined>;

export function createIngredientDraft(createId: () => string): IngredientDraft {
  return { id: createId(), name: '', quantity: '', unit: '' };
}

export function createStepDraft(createId: () => string): StepDraft {
  return { id: createId(), text: '' };
}

export function createRecipeForm(
  createId: () => string,
  recipe?: Recipe,
): RecipeFormValues {
  return {
    title: recipe?.title ?? '',
    description: recipe?.description ?? '',
    category: recipe?.category ?? 'lunch',
    difficulty: recipe?.difficulty ?? 'easy',
    prepTime: recipe === undefined ? '' : String(recipe.prepTimeMinutes),
    cookTime: recipe === undefined ? '' : String(recipe.cookTimeMinutes),
    ingredients: recipe === undefined
      ? [createIngredientDraft(createId)]
      : recipe.ingredients.map((item) => ({ ...item, quantity: String(item.quantity) })),
    instructions: recipe === undefined
      ? [createStepDraft(createId)]
      : recipe.instructions.map((text) => ({ id: createId(), text })),
  };
}

function parseNumber(value: string): number | undefined {
  const normalized = value.trim().replace(',', '.');
  if (normalized.length === 0 || !/^\d+(\.\d+)?$/.test(normalized)) {
    return undefined;
  }
  const number = Number(normalized);
  return Number.isFinite(number) ? number : undefined;
}

export function validateRecipeForm(values: RecipeFormValues): RecipeFormErrors {
  const errors: RecipeFormErrors = {};
  if (values.title.trim().length === 0) {
    errors.title = 'Saisis un titre.';
  }
  if (values.description.trim().length === 0) {
    errors.description = 'Ajoute une description.';
  }
  for (const [key, value] of [['prepTime', values.prepTime], ['cookTime', values.cookTime]] as const) {
    const minutes = parseNumber(value);
    if (minutes === undefined || !Number.isInteger(minutes)) {
      errors[key] = 'Saisis un nombre entier de minutes, supérieur ou égal à 0.';
    }
  }
  if (values.ingredients.length === 0) {
    errors.ingredients = 'Ajoute au moins un ingrédient.';
  }
  values.ingredients.forEach((item) => {
    if (item.name.trim().length === 0) {
      errors[`${item.id}:name`] = 'Saisis un nom.';
    }
    const quantity = parseNumber(item.quantity);
    if (quantity === undefined || quantity <= 0) {
      errors[`${item.id}:quantity`] = 'La quantité doit être supérieure à 0.';
    }
    if (item.unit.trim().length === 0) {
      errors[`${item.id}:unit`] = 'Saisis une unité.';
    }
  });
  if (values.instructions.length === 0) {
    errors.instructions = 'Ajoute au moins une étape.';
  }
  values.instructions.forEach((step) => {
    if (step.text.trim().length === 0) {
      errors[`${step.id}:text`] = 'Décris cette étape.';
    }
  });
  return errors;
}

export function toRecipeInput(
  values: RecipeFormValues,
  userId: string,
  createdAt: string,
): Omit<Recipe, 'id'> {
  if (Object.keys(validateRecipeForm(values)).length > 0) {
    throw new Error('Vérifie les champs du formulaire.');
  }
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    category: values.category,
    difficulty: values.difficulty,
    prepTimeMinutes: parseNumber(values.prepTime) ?? 0,
    cookTimeMinutes: parseNumber(values.cookTime) ?? 0,
    ingredients: values.ingredients.map((item) => ({
      id: item.id,
      name: item.name.trim(),
      quantity: parseNumber(item.quantity) ?? 0,
      unit: item.unit.trim(),
    })),
    instructions: values.instructions.map((step) => step.text.trim()),
    createdBy: userId,
    createdAt,
  };
}
