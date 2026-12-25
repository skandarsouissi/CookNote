import type { ShoppingEntry } from '../src/store/useShoppingStore';
import { groupShoppingItems } from '../src/utils/groupShoppingItems';

const entries: ShoppingEntry[] = [
  { id: '1', recipeId: 'r1', recipeTitle: 'Salade', ingredientId: 'i1', name: 'Tomate', quantity: 2, unit: 'pièces', isChecked: false },
  { id: '2', recipeId: 'r2', recipeTitle: 'Soupe', ingredientId: 'i2', name: 'Carotte', quantity: 3, unit: 'pièces', isChecked: true },
  { id: '3', recipeId: 'r1', recipeTitle: 'Salade', ingredientId: 'i3', name: 'Sel', quantity: 1, unit: 'pincée', isChecked: false },
];

test('groups items by recipe while preserving their order', () => {
  const sections = groupShoppingItems(entries);
  expect(sections.map((section) => section.title)).toEqual(['Salade', 'Soupe']);
  expect(sections[0]?.data.map((item) => item.id)).toEqual(['1', '3']);
  expect(sections[1]?.data.map((item) => item.id)).toEqual(['2']);
  expect(entries).toHaveLength(3);
});

test('returns no sections for an empty list', () => {
  expect(groupShoppingItems([])).toEqual([]);
});
