import type { Category, Difficulty, Recipe } from '../types';

export const categoryLabels: Record<Category, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  dessert: 'Dessert',
  snack: 'Snack',
  other: 'Autres',
};

export const difficultyLabels: Record<Difficulty, string> = {
  easy: 'Facile',
  medium: 'Moyenne',
  hard: 'Difficile',
};

export function normalizeRecipeSearch(value: string): string {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function matchesRecipeSearch(recipe: Recipe, query: string): boolean {
  const term = normalizeRecipeSearch(query);
  return (
    term.length === 0 ||
    normalizeRecipeSearch(recipe.title).includes(term) ||
    recipe.ingredients.some((item) => normalizeRecipeSearch(item.name).includes(term))
  );
}

export interface RecipeFilters {
  query: string;
  category: Category | null;
  difficulty: Difficulty | null;
  maxMinutes: number | null;
}

export function filterRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  return recipes.filter(
    (recipe) =>
      matchesRecipeSearch(recipe, filters.query) &&
      (filters.category === null || recipe.category === filters.category) &&
      (filters.difficulty === null || recipe.difficulty === filters.difficulty) &&
      (filters.maxMinutes === null ||
        recipe.prepTimeMinutes + recipe.cookTimeMinutes <= filters.maxMinutes),
  );
}

export function getDailyRecipe(recipes: Recipe[], date = new Date()): Recipe | undefined {
  if (recipes.length === 0) {
    return undefined;
  }
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const index = ((day % recipes.length) + recipes.length) % recipes.length;
  return recipes[index];
}
