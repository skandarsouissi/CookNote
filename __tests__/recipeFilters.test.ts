import type { Recipe } from '../src/types';
import { filterRecipes, getDailyRecipe, matchesRecipeSearch } from '../src/utils/recipeFilters';

const salad: Recipe = {
  id: 'salad',
  title: 'Salade de tomates',
  description: 'Une salade.',
  category: 'lunch',
  difficulty: 'easy',
  ingredients: [{ id: 'i1', name: 'Basilic', quantity: 5, unit: 'feuilles' }],
  instructions: ['Mélanger.'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 0,
  createdBy: 'catalog',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const soup: Recipe = {
  ...salad,
  id: 'soup',
  title: 'Velouté',
  category: 'dinner',
  difficulty: 'medium',
  prepTimeMinutes: 10,
  cookTimeMinutes: 25,
};

test('searches titles and ingredients without accents or case sensitivity', () => {
  expect(matchesRecipeSearch(soup, ' VELOUTE ')).toBe(true);
  expect(matchesRecipeSearch(salad, 'BASILIC')).toBe(true);
  expect(matchesRecipeSearch(salad, 'inconnu')).toBe(false);
});

test('combines category, difficulty and total duration filters', () => {
  expect(filterRecipes([salad, soup], {
    query: '',
    category: null,
    difficulty: null,
    maxMinutes: 30,
  })).toEqual([salad]);
  expect(filterRecipes([salad, soup], {
    query: 'basilic',
    category: 'dinner',
    difficulty: 'medium',
    maxMinutes: 40,
  })).toEqual([soup]);
  expect(filterRecipes([salad, soup], {
    query: '',
    category: 'lunch',
    difficulty: 'medium',
    maxMinutes: null,
  })).toEqual([]);
});

test('keeps the daily recipe stable for the same local date', () => {
  const recipes = [salad, soup];
  const morning = getDailyRecipe(recipes, new Date(2026, 4, 10, 8));
  const evening = getDailyRecipe(recipes, new Date(2026, 4, 10, 20));
  const nextDay = getDailyRecipe(recipes, new Date(2026, 4, 11, 8));
  expect(morning).toBe(evening);
  expect(nextDay).not.toBe(morning);
  expect(getDailyRecipe([])).toBeUndefined();
});
