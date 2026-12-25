import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { recipeRepository } from '../repositories/recipeRepository';
import type { Recipe } from '../types';
import { createLocalId } from '../utils/createLocalId';
import { isRecipe } from '../utils/isRecipe';
import { createMmkvJsonStorage } from './storage';
import { useFavoritesStore } from './useFavoritesStore';

type RecipeInput = Omit<Recipe, 'id'>;
export type RecipesStatus = 'idle' | 'loading' | 'success' | 'error';

interface PersistedRecipes {
  personalByUser: Record<string, Recipe[] | undefined>;
}

interface RecipesState extends PersistedRecipes {
  catalog: Recipe[];
  status: RecipesStatus;
  error: string | null;
}

interface RecipesActions {
  loadRecipes: () => Promise<void>;
  retry: () => Promise<void>;
  drawRandomRecipe: (excludeId?: string) => Promise<Recipe>;
  createRecipe: (userId: string, input: RecipeInput) => Recipe;
  updateRecipe: (userId: string, id: string, input: RecipeInput) => boolean;
  deleteRecipe: (userId: string, id: string) => boolean;
}

const emptyRecipes: Recipe[] = [];
let latestRequest = 0;

export function selectPersonalRecipes(state: RecipesState, userId: string): Recipe[] {
  return state.personalByUser[userId] ?? emptyRecipes;
}

function validateRecipe(recipe: Recipe): void {
  if (!isRecipe(recipe)) {
    throw new Error('Vérifie les informations de la recette.');
  }
}

export const useRecipesStore = create<RecipesState & RecipesActions>()(
  persist(
    (set, get) => ({
      catalog: [],
      personalByUser: {},
      status: 'idle',
      error: null,

      loadRecipes: async () => {
        const request = ++latestRequest;
        set({ status: 'loading', error: null });
        try {
          const catalog = await recipeRepository.getAll();
          if (request === latestRequest) {
            set({ catalog, status: 'success', error: null });
          }
        } catch {
          if (request === latestRequest) {
            set({ status: 'error', error: 'Impossible de charger les recettes. Réessaie.' });
          }
        }
      },
      retry: () => get().loadRecipes(),
      drawRandomRecipe: async (excludeId) => {
        const recipe = await recipeRepository.getRandom();
        if (recipe.id !== excludeId) {
          return recipe;
        }
        const alternatives = get().catalog.filter((item) => item.id !== excludeId);
        return alternatives[Math.floor(Math.random() * alternatives.length)] ?? recipe;
      },

      createRecipe: (userId, input) => {
        if (userId.trim().length === 0) {
          throw new Error('Utilisateur requis.');
        }
        const recipe: Recipe = { ...input, id: createLocalId(), createdBy: userId };
        validateRecipe(recipe);
        set((state) => ({
          personalByUser: {
            ...state.personalByUser,
            [userId]: [...selectPersonalRecipes(state, userId), recipe],
          },
        }));
        return recipe;
      },

      updateRecipe: (userId, id, input) => {
        const recipes = selectPersonalRecipes(get(), userId);
        const existing = recipes.find((recipe) => recipe.id === id && recipe.createdBy === userId);
        if (existing === undefined) {
          return false;
        }
        const updated: Recipe = {
          ...input,
          id,
          createdBy: userId,
          createdAt: existing.createdAt,
        };
        validateRecipe(updated);
        set((state) => ({
          personalByUser: {
            ...state.personalByUser,
            [userId]: recipes.map((recipe) => recipe.id === id ? updated : recipe),
          },
        }));
        return true;
      },

      deleteRecipe: (userId, id) => {
        const recipes = selectPersonalRecipes(get(), userId);
        if (!recipes.some((recipe) => recipe.id === id && recipe.createdBy === userId)) {
          return false;
        }
        set((state) => ({
          personalByUser: {
            ...state.personalByUser,
            [userId]: recipes.filter((recipe) => recipe.id !== id),
          },
        }));
        useFavoritesStore.getState().removeFavorite(userId, id);
        return true;
      },
    }),
    {
      name: 'cooknote-recipes',
      storage: createMmkvJsonStorage<PersistedRecipes>(),
      partialize: (state): PersistedRecipes => ({ personalByUser: state.personalByUser }),
    },
  ),
);
