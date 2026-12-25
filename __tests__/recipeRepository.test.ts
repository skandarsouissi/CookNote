import {
  RecipeNotFoundError,
  RecipeRepository,
  SimulatedRecipeError,
  recipeRepository,
} from '../src/repositories/recipeRepository';

jest.mock('../src/store/useSettingsStore', () => ({
  useSettingsStore: { getState: () => ({ simulateErrors: false }) },
}));

async function finishRequest<T>(request: Promise<T>): Promise<T> {
  jest.runAllTimers();
  return request;
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('returns all recipes after a delay between 300 and 800 ms', async () => {
  jest.spyOn(Math, 'random').mockReturnValue(0);
  let finished = false;
  const request = recipeRepository.getAll().then((recipes) => {
    finished = true;
    return recipes;
  });
  jest.advanceTimersByTime(299);
  await Promise.resolve();
  expect(finished).toBe(false);
  jest.advanceTimersByTime(1);
  expect(await request).toHaveLength(20);
});

test('supports the upper delay boundary', async () => {
  jest.spyOn(Math, 'random').mockReturnValue(0.999);
  let finished = false;
  const request = recipeRepository.getAll().then((recipes) => {
    finished = true;
    return recipes;
  });
  jest.advanceTimersByTime(799);
  await Promise.resolve();
  expect(finished).toBe(false);
  jest.advanceTimersByTime(1);
  expect(await request).toHaveLength(20);
});

test('finds a recipe by id and reports missing ids', async () => {
  const recipe = await finishRequest(recipeRepository.getById('porridge-pommes'));
  expect(recipe.title).toBe('Porridge aux pommes');
  await expect(finishRequest(recipeRepository.getById('missing'))).rejects.toBeInstanceOf(
    RecipeNotFoundError,
  );
});

test('filters by category', async () => {
  const recipes = await finishRequest(recipeRepository.getByCategory('dessert'));
  expect(recipes).toHaveLength(4);
  expect(recipes.every((recipe) => recipe.category === 'dessert')).toBe(true);
});

test('searches titles and ingredients without case or accent sensitivity', async () => {
  const titles = await finishRequest(recipeRepository.search(' VELOUTE '));
  expect(titles.map((recipe) => recipe.id)).toContain('veloute-carottes');
  const ingredients = await finishRequest(recipeRepository.search('MYRTILLES'));
  expect(ingredients.map((recipe) => recipe.id)).toContain('muffins-myrtilles');
  expect(await finishRequest(recipeRepository.search('   '))).toHaveLength(20);
  expect(await finishRequest(recipeRepository.search('introuvable'))).toEqual([]);
});

test('returns a random recipe and handles an empty catalog', async () => {
  const recipe = await finishRequest(recipeRepository.getRandom());
  expect(recipe.id).toBeTruthy();
  await expect(finishRequest(new RecipeRepository([]).getRandom())).rejects.toBeInstanceOf(
    RecipeNotFoundError,
  );
});

test('rejects invalid catalog entries', async () => {
  await expect(finishRequest(new RecipeRepository([{}]).getAll())).rejects.toThrow(
    'Le catalogue de recettes est invalide.',
  );
});

test('returns independent copies of recipes', async () => {
  const first = await finishRequest(recipeRepository.getById('porridge-pommes'));
  first.title = 'Titre modifié';
  first.ingredients[0] = { id: 'changed', name: 'Test', quantity: 1, unit: 'g' };
  const second = await finishRequest(recipeRepository.getById('porridge-pommes'));
  expect(second.title).toBe('Porridge aux pommes');
  expect(second.ingredients[0]?.id).toBe('porridge-pommes-1');
});

test('fails every third request while simulation is enabled', async () => {
  let enabled = false;
  const repository = new RecipeRepository(undefined, () => enabled);
  await expect(finishRequest(repository.getAll())).resolves.toHaveLength(20);

  enabled = true;
  await expect(finishRequest(repository.getAll())).resolves.toHaveLength(20);
  await expect(finishRequest(repository.search('pomme'))).resolves.toBeDefined();
  await expect(finishRequest(repository.getRandom())).rejects.toBeInstanceOf(
    SimulatedRecipeError,
  );
  await expect(finishRequest(repository.getAll())).resolves.toHaveLength(20);
  await expect(finishRequest(repository.getAll())).resolves.toHaveLength(20);
  await expect(finishRequest(repository.getAll())).rejects.toBeInstanceOf(
    SimulatedRecipeError,
  );

  enabled = false;
  await expect(finishRequest(repository.getAll())).resolves.toHaveLength(20);
  enabled = true;
  await expect(finishRequest(repository.getAll())).resolves.toHaveLength(20);
});
