import { recipeRepository } from '../src/repositories/recipeRepository';
import { selectFavoriteIds, useFavoritesStore } from '../src/store/useFavoritesStore';
import { selectPersonalRecipes, useRecipesStore } from '../src/store/useRecipesStore';
import {
  selectShoppingItems,
  selectShoppingProgress,
  useShoppingStore,
} from '../src/store/useShoppingStore';
import type { Ingredient, Recipe } from '../src/types';

jest.mock('../src/store/storage', () => {
  const values = new Map<string, unknown>();
  return {
    createMmkvJsonStorage: () => ({
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: unknown) => {
        values.set(key, value);
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
    }),
  };
});
jest.mock('../src/repositories/recipeRepository', () => ({
    recipeRepository: { getAll: jest.fn(), getRandom: jest.fn() },
}));
jest.mock('../src/utils/createLocalId', () => {
  let nextId = 0;
  return { createLocalId: () => `local-${++nextId}` };
});

const ingredient: Ingredient = { id: 'i1', name: 'Tomate', quantity: 2, unit: 'pièces' };
const input: Omit<Recipe, 'id'> = {
  title: 'Salade',
  description: 'Une salade.',
  category: 'lunch',
  difficulty: 'easy',
  ingredients: [ingredient],
  instructions: ['Couper les tomates.'],
  prepTimeMinutes: 5,
  cookTimeMinutes: 0,
  createdBy: 'alice',
  createdAt: '2026-01-01T00:00:00.000Z',
};

beforeEach(() => {
  useRecipesStore.setState({ catalog: [], personalByUser: {}, status: 'idle', error: null });
  useFavoritesStore.setState({ idsByUser: {} });
  useShoppingStore.setState({ itemsByUser: {} });
  jest.clearAllMocks();
});

test('loads the catalog and retries after a failure', async () => {
  const getAll = jest.mocked(recipeRepository.getAll);
  getAll.mockRejectedValueOnce(new Error('Erreur locale'));
  getAll.mockResolvedValueOnce([{ ...input, id: 'catalog-1' }]);
  const loading = useRecipesStore.getState().loadRecipes();
  expect(useRecipesStore.getState().status).toBe('loading');
  await loading;
  expect(useRecipesStore.getState().status).toBe('error');
  await useRecipesStore.getState().retry();
  expect(useRecipesStore.getState().status).toBe('success');
  expect(useRecipesStore.getState().catalog).toHaveLength(1);
});

test('draws another recipe when the repository returns the featured one', async () => {
  const first: Recipe = { ...input, id: 'first' };
  const second: Recipe = { ...input, id: 'second' };
  useRecipesStore.setState({ catalog: [first, second] });
  jest.mocked(recipeRepository.getRandom).mockResolvedValueOnce(first);
  expect((await useRecipesStore.getState().drawRandomRecipe('first')).id).toBe('second');
});

test('allows a failed random draw to be retried', async () => {
  const recipe: Recipe = { ...input, id: 'retry-result' };
  const getRandom = jest.mocked(recipeRepository.getRandom);
  getRandom.mockRejectedValueOnce(new Error('Erreur simulée'));
  getRandom.mockResolvedValueOnce(recipe);
  await expect(useRecipesStore.getState().drawRandomRecipe()).rejects.toThrow('Erreur simulée');
  await expect(useRecipesStore.getState().drawRandomRecipe()).resolves.toEqual(recipe);
});

test('creates, updates and deletes personal recipes for their owner', () => {
  const actions = useRecipesStore.getState();
  const recipe = actions.createRecipe('alice', input);
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'bob')).toEqual([]);
  expect(actions.updateRecipe('bob', recipe.id, input)).toBe(false);
  expect(actions.deleteRecipe('bob', recipe.id)).toBe(false);
  expect(actions.updateRecipe('alice', recipe.id, { ...input, title: 'Salade verte' })).toBe(true);
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'alice')[0]?.title).toBe('Salade verte');
  useFavoritesStore.getState().toggleFavorite('alice', recipe.id);
  expect(actions.deleteRecipe('alice', recipe.id)).toBe(true);
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'alice')).toEqual([]);
  expect(selectFavoriteIds(useFavoritesStore.getState(), 'alice')).toEqual([]);
});

test('rejects invalid personal recipes', () => {
  expect(() => useRecipesStore.getState().createRecipe('alice', { ...input, ingredients: [] })).toThrow();
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'alice')).toEqual([]);
});

test('keeps favorites separate for each user', () => {
  const actions = useFavoritesStore.getState();
  actions.toggleFavorite('alice', 'catalog-1');
  expect(selectFavoriteIds(useFavoritesStore.getState(), 'alice')).toEqual(['catalog-1']);
  expect(selectFavoriteIds(useFavoritesStore.getState(), 'bob')).toEqual([]);
  actions.toggleFavorite('alice', 'catalog-1');
  expect(selectFavoriteIds(useFavoritesStore.getState(), 'alice')).toEqual([]);
});

test('rehydrates personal recipes from persisted storage', async () => {
  const recipe = useRecipesStore.getState().createRecipe('alice', input);
  const storage = useRecipesStore.persist.getOptions().storage;
  if (storage === undefined) {
    throw new Error('Stockage absent du test.');
  }
  const saved = await storage.getItem('cooknote-recipes');
  if (saved === null) {
    throw new Error('Recettes absentes du stockage de test.');
  }
  useRecipesStore.setState({ personalByUser: {} });
  await storage.setItem('cooknote-recipes', saved);
  await useRecipesStore.persist.rehydrate();
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'alice')[0]?.id).toBe(recipe.id);
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'bob')).toEqual([]);
});

test('groups shopping ingredients by recipe and tracks purchased items per user', () => {
  const actions = useShoppingStore.getState();
  const recipe = { id: 'r1', title: 'Salade' };
  actions.addIngredient('alice', recipe, ingredient);
  actions.addIngredient('alice', recipe, ingredient);
  actions.addIngredient('bob', recipe, ingredient);
  const item = selectShoppingItems(useShoppingStore.getState(), 'alice')[0];
  if (item === undefined) {
    throw new Error('Article absent du test.');
  }
  expect(item.quantity).toBe(4);
  expect(item.recipeId).toBe('r1');
  actions.toggleChecked('alice', item.id);
  expect(selectShoppingProgress(useShoppingStore.getState(), 'alice')).toEqual({ bought: 1, total: 1 });
  actions.removeChecked('alice');
  expect(selectShoppingItems(useShoppingStore.getState(), 'alice')).toEqual([]);
  expect(selectShoppingItems(useShoppingStore.getState(), 'bob')).toHaveLength(1);
  actions.clear('bob');
  expect(selectShoppingItems(useShoppingStore.getState(), 'bob')).toEqual([]);
});
