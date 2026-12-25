import { shallow } from 'zustand/shallow';

import { selectFavoriteIds, useFavoritesStore } from '../src/store/useFavoritesStore';
import { selectPersonalRecipes, useRecipesStore } from '../src/store/useRecipesStore';
import {
  selectShoppingItems,
  selectShoppingProgress,
  useShoppingStore,
} from '../src/store/useShoppingStore';

jest.mock('../src/store/storage', () => ({
  createMmkvJsonStorage: () => ({
    getItem: () => null,
    setItem: () => undefined,
    removeItem: () => undefined,
  }),
}));
jest.mock('../src/repositories/recipeRepository', () => ({
  recipeRepository: { getAll: jest.fn(), getRandom: jest.fn() },
}));
jest.mock('../src/utils/createLocalId', () => ({
  createLocalId: () => 'item-1',
}));

beforeEach(() => {
  useFavoritesStore.setState({ idsByUser: {} });
  useRecipesStore.setState({ catalog: [], personalByUser: {}, status: 'idle', error: null });
  useShoppingStore.setState({ itemsByUser: {} });
});

test('empty per-user selections keep stable references', () => {
  const favorites = selectFavoriteIds(useFavoritesStore.getState(), 'alice');
  const recipes = selectPersonalRecipes(useRecipesStore.getState(), 'alice');
  const items = selectShoppingItems(useShoppingStore.getState(), 'alice');
  useFavoritesStore.getState().toggleFavorite('bob', 'r1');
  useRecipesStore.setState({ status: 'loading' });
  useShoppingStore.getState().addIngredient(
    'bob',
    { id: 'r1', title: 'Salade' },
    { id: 'i1', name: 'Tomate', quantity: 2, unit: 'pièces' },
  );
  expect(selectFavoriteIds(useFavoritesStore.getState(), 'alice')).toBe(favorites);
  expect(selectPersonalRecipes(useRecipesStore.getState(), 'alice')).toBe(recipes);
  expect(selectShoppingItems(useShoppingStore.getState(), 'alice')).toBe(items);
});

test('shopping progress is shallow-equal until the selected user changes it', () => {
  const before = selectShoppingProgress(useShoppingStore.getState(), 'alice');
  useShoppingStore.getState().addIngredient(
    'bob',
    { id: 'r1', title: 'Salade' },
    { id: 'i1', name: 'Tomate', quantity: 2, unit: 'pièces' },
  );
  expect(shallow(before, selectShoppingProgress(useShoppingStore.getState(), 'alice'))).toBe(true);
  useShoppingStore.getState().addIngredient(
    'alice',
    { id: 'r1', title: 'Salade' },
    { id: 'i1', name: 'Tomate', quantity: 2, unit: 'pièces' },
  );
  const after = selectShoppingProgress(useShoppingStore.getState(), 'alice');
  expect(shallow(before, after)).toBe(false);
  expect(after).toEqual({ bought: 0, total: 1 });
});
