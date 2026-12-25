import type { Category, Difficulty, Ingredient, Recipe } from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isCategory(value: unknown): value is Category {
  return (
    value === 'breakfast' ||
    value === 'lunch' ||
    value === 'dinner' ||
    value === 'dessert' ||
    value === 'snack' ||
    value === 'other'
  );
}

function isDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function isIngredient(value: unknown): value is Ingredient {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isNonNegativeNumber(value.quantity) &&
    value.quantity > 0 &&
    isNonEmptyString(value.unit)
  );
}

export function isRecipe(value: unknown): value is Recipe {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.description) &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    Array.from(value.ingredients).every(isIngredient) &&
    Array.isArray(value.instructions) &&
    value.instructions.length > 0 &&
    Array.from(value.instructions).every(isNonEmptyString) &&
    isNonNegativeNumber(value.prepTimeMinutes) &&
    isNonNegativeNumber(value.cookTimeMinutes) &&
    isNonEmptyString(value.createdBy) &&
    isNonEmptyString(value.createdAt)
  );
}
