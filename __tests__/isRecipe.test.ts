import recipes from '../assets/data/recipes.json';
import { isRecipe } from '../src/utils/isRecipe';

const validRecipe = {
  id: 'test-salad',
  title: 'Salade',
  description: 'Une salade fraîche.',
  category: 'lunch',
  difficulty: 'easy',
  ingredients: [{ id: 'i1', name: 'Tomate', quantity: 2, unit: 'pièces' }],
  instructions: ['Couper les tomates.'],
  prepTimeMinutes: 5,
  cookTimeMinutes: 0,
  createdBy: 'catalog',
  createdAt: '2026-01-01T00:00:00.000Z',
};

test('accepts the local catalog', () => {
  expect(recipes).toHaveLength(20);
  expect(recipes.every(isRecipe)).toBe(true);
});

test('accepts a valid recipe with no cooking time', () => {
  expect(isRecipe(validRecipe)).toBe(true);
});

test.each([null, undefined, 'recette', 42, [], {}])(
  'rejects an invalid value %s',
  (value) => {
    expect(isRecipe(value)).toBe(false);
  },
);

test.each([
  { category: 'unknown' },
  { difficulty: 'unknown' },
  { title: '' },
  { ingredients: [] },
  { ingredients: new Array<unknown>(1) },
  { ingredients: [{ id: 'i1', name: 'Tomate', quantity: 0, unit: 'pièce' }] },
  { ingredients: [{ id: 'i1', name: 'Tomate', quantity: '2', unit: 'pièce' }] },
  { instructions: [] },
  { instructions: new Array<unknown>(1) },
  { instructions: [42] },
  { prepTimeMinutes: -1 },
  { cookTimeMinutes: Number.NaN },
])('rejects invalid fields %j', (fields) => {
  expect(isRecipe({ ...validRecipe, ...fields })).toBe(false);
});
