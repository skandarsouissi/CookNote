import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createMmkvJsonStorage } from './storage';

interface FavoritesState {
  idsByUser: Record<string, string[] | undefined>;
}

interface FavoritesActions {
  toggleFavorite: (userId: string, recipeId: string) => void;
  removeFavorite: (userId: string, recipeId: string) => void;
}

const emptyIds: string[] = [];

export function selectFavoriteIds(state: FavoritesState, userId: string): string[] {
  return state.idsByUser[userId] ?? emptyIds;
}

export const useFavoritesStore = create<FavoritesState & FavoritesActions>()(
  persist(
    (set) => ({
      idsByUser: {},
      toggleFavorite: (userId, recipeId) => {
        if (userId.trim().length === 0 || recipeId.trim().length === 0) {
          return;
        }
        set((state) => {
          const ids = selectFavoriteIds(state, userId);
          return {
            idsByUser: {
              ...state.idsByUser,
              [userId]: ids.includes(recipeId)
                ? ids.filter((id) => id !== recipeId)
                : [...ids, recipeId],
            },
          };
        });
      },
      removeFavorite: (userId, recipeId) => {
        set((state) => ({
          idsByUser: {
            ...state.idsByUser,
            [userId]: selectFavoriteIds(state, userId).filter((id) => id !== recipeId),
          },
        }));
      },
    }),
    {
      name: 'cooknote-favorites',
      storage: createMmkvJsonStorage<FavoritesState>(),
      partialize: (state): FavoritesState => ({ idsByUser: state.idsByUser }),
    },
  ),
);
