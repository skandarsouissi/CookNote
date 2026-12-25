import localRecipes from '../../assets/data/recipes.json';
import type { Category, Recipe } from '../types';
import { isRecipe } from '../utils/isRecipe';
import { matchesRecipeSearch } from '../utils/recipeFilters';
import { useSettingsStore } from '../store/useSettingsStore';

export class RecipeNotFoundError extends Error {
  constructor(id?: string) {
    super(id === undefined ? 'Aucune recette disponible.' : `Recette introuvable : ${id}`);
    this.name = 'RecipeNotFoundError';
  }
}

export class SimulatedRecipeError extends Error {
  constructor() {
    super('Impossible de charger les recettes. Réessaie.');
    this.name = 'SimulatedRecipeError';
  }
}

function waitForLocalRequest(): Promise<void> {
  const delay = 300 + Math.floor(Math.random() * 501);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

function copyRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    ingredients: recipe.ingredients.map((ingredient) => ({ ...ingredient })),
    instructions: [...recipe.instructions],
  };
}

export class RecipeRepository {
  private requestCount = 0;

  constructor(
    private readonly catalog: unknown = localRecipes,
    private readonly simulateErrors: () => boolean = () =>
      useSettingsStore.getState().simulateErrors,
  ) {}

  private async readCatalog(): Promise<Recipe[]> {
    if (this.simulateErrors()) {
      this.requestCount += 1;
    } else {
      this.requestCount = 0;
    }
    const shouldFail = this.requestCount === 3;
    if (shouldFail) {
      this.requestCount = 0;
    }

    await waitForLocalRequest();

    if (shouldFail) {
      throw new SimulatedRecipeError();
    }

    if (!Array.isArray(this.catalog)) {
      throw new Error('Le catalogue de recettes est invalide.');
    }

    const entries: unknown[] = Array.from(this.catalog);
    if (!entries.every(isRecipe)) {
      throw new Error('Le catalogue de recettes est invalide.');
    }

    return entries.map(copyRecipe);
  }

  async getAll(): Promise<Recipe[]> {
    return this.readCatalog();
  }

  async getById(id: string): Promise<Recipe> {
    const recipes = await this.readCatalog();
    const recipe = recipes.find((item) => item.id === id);
    if (recipe === undefined) {
      throw new RecipeNotFoundError(id);
    }
    return recipe;
  }

  async getByCategory(category: Category): Promise<Recipe[]> {
    const recipes = await this.readCatalog();
    return recipes.filter((recipe) => recipe.category === category);
  }

  async search(query: string): Promise<Recipe[]> {
    const recipes = await this.readCatalog();
    return recipes.filter((recipe) => matchesRecipeSearch(recipe, query));
  }

  async getRandom(): Promise<Recipe> {
    const recipes = await this.readCatalog();
    const index = Math.floor(Math.random() * recipes.length);
    const recipe = recipes[index];
    if (recipe === undefined) {
      throw new RecipeNotFoundError();
    }
    return recipe;
  }
}

export const recipeRepository = new RecipeRepository();
