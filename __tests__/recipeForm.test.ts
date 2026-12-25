import type { Recipe } from '../src/types';
import {
  createRecipeForm,
  toRecipeInput,
  validateRecipeForm,
  type RecipeFormValues,
} from '../src/utils/recipeForm';

const recipe: Recipe = {
  id: 'r1',
  title: 'Soupe',
  description: 'Une soupe.',
  category: 'dinner',
  difficulty: 'easy',
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  ingredients: [{ id: 'i1', name: 'Carotte', quantity: 1.5, unit: 'kg' }],
  instructions: ['Couper les carottes.'],
  createdBy: 'alice',
  createdAt: '2026-01-01T00:00:00.000Z',
};

function createTestId() {
  let next = 0;
  return () => `draft-${++next}`;
}

test('starts with one ingredient and one step', () => {
  const form = createRecipeForm(createTestId());
  expect(form.ingredients).toHaveLength(1);
  expect(form.instructions).toHaveLength(1);
  expect(validateRecipeForm(form).title).toBeDefined();
});

test('converts an edited recipe and accepts French decimals', () => {
  const form = createRecipeForm(createTestId(), recipe);
  const ingredient = form.ingredients[0];
  if (ingredient === undefined) {
    throw new Error('Ingrédient absent du test.');
  }
  ingredient.quantity = '2,5';
  expect(validateRecipeForm(form)).toEqual({});
  const input = toRecipeInput(form, 'alice', recipe.createdAt);
  expect(input.ingredients[0]?.quantity).toBe(2.5);
  expect(input.instructions).toEqual(recipe.instructions);
  expect(input.createdBy).toBe('alice');
});

test('rejects empty steps, zero quantities and invalid times', () => {
  const form: RecipeFormValues = {
    ...createRecipeForm(createTestId(), recipe),
    prepTime: '-1',
    cookTime: '2.5',
    ingredients: [{ id: 'i1', name: 'Carotte', quantity: '0', unit: 'kg' }],
    instructions: [{ id: 's1', text: ' ' }],
  };
  const errors = validateRecipeForm(form);
  expect(errors.prepTime).toBeDefined();
  expect(errors.cookTime).toBeDefined();
  expect(errors['i1:quantity']).toBeDefined();
  expect(errors['s1:text']).toBeDefined();
  expect(() => toRecipeInput(form, 'alice', recipe.createdAt)).toThrow();
});

test('requires at least one ingredient and one step', () => {
  const form = { ...createRecipeForm(createTestId(), recipe), ingredients: [], instructions: [] };
  expect(validateRecipeForm(form).ingredients).toBeDefined();
  expect(validateRecipeForm(form).instructions).toBeDefined();
});
