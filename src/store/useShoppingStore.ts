import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Ingredient, Recipe, ShoppingItem } from '../types';
import { createLocalId } from '../utils/createLocalId';
import { createMmkvJsonStorage } from './storage';

export interface ShoppingEntry extends ShoppingItem {
  recipeId: string;
  recipeTitle: string;
  ingredientId: string;
}

interface ShoppingState {
  itemsByUser: Record<string, ShoppingEntry[] | undefined>;
}

interface ShoppingActions {
  addIngredient: (
    userId: string,
    recipe: Pick<Recipe, 'id' | 'title'>,
    ingredient: Ingredient,
  ) => void;
  toggleChecked: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clear: (userId: string) => void;
}

const emptyItems: ShoppingEntry[] = [];

export function selectShoppingItems(state: ShoppingState, userId: string): ShoppingEntry[] {
  return state.itemsByUser[userId] ?? emptyItems;
}

export function selectShoppingProgress(state: ShoppingState, userId: string) {
  const items = selectShoppingItems(state, userId);
  return {
    bought: items.filter((item) => item.isChecked).length,
    total: items.length,
  };
}

export const useShoppingStore = create<ShoppingState & ShoppingActions>()(
  persist(
    (set) => ({
      itemsByUser: {},
      addIngredient: (userId, recipe, ingredient) => {
        if (
          userId.trim().length === 0 ||
          !Number.isFinite(ingredient.quantity) ||
          ingredient.quantity <= 0
        ) {
          return;
        }
        set((state) => {
          const items = selectShoppingItems(state, userId);
          const existing = items.find(
            (item) =>
              item.recipeId === recipe.id &&
              item.ingredientId === ingredient.id &&
              item.unit === ingredient.unit,
          );
          const nextItems = existing === undefined
            ? [
                ...items,
                {
                  id: createLocalId(),
                  recipeId: recipe.id,
                  recipeTitle: recipe.title,
                  ingredientId: ingredient.id,
                  name: ingredient.name,
                  quantity: ingredient.quantity,
                  unit: ingredient.unit,
                  isChecked: false,
                },
              ]
            : items.map((item) =>
                item.id === existing.id
                  ? { ...item, quantity: item.quantity + ingredient.quantity, isChecked: false }
                  : item,
              );
          return { itemsByUser: { ...state.itemsByUser, [userId]: nextItems } };
        });
      },
      toggleChecked: (userId, itemId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: selectShoppingItems(state, userId).map((item) =>
              item.id === itemId ? { ...item, isChecked: !item.isChecked } : item,
            ),
          },
        }));
      },
      removeChecked: (userId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: selectShoppingItems(state, userId).filter((item) => !item.isChecked),
          },
        }));
      },
      clear: (userId) => {
        set((state) => ({
          itemsByUser: { ...state.itemsByUser, [userId]: [] },
        }));
      },
    }),
    {
      name: 'cooknote-shopping',
      storage: createMmkvJsonStorage<ShoppingState>(),
      partialize: (state): ShoppingState => ({ itemsByUser: state.itemsByUser }),
    },
  ),
);
