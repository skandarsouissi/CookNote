import { useSettingsStore } from '../src/store/useSettingsStore';

jest.mock('../src/store/storage', () => ({
  createMmkvJsonStorage: () => {
    const items = new Map<string, unknown>();
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: unknown) => {
        items.set(key, value);
      },
      removeItem: (key: string) => {
        items.delete(key);
      },
    };
  },
}));

test('persists the error simulation preference', async () => {
  expect(useSettingsStore.getState().simulateErrors).toBe(false);
  useSettingsStore.getState().setSimulateErrors(true);
  useSettingsStore.setState({ simulateErrors: false });
  await useSettingsStore.persist.rehydrate();
  expect(useSettingsStore.getState().simulateErrors).toBe(false);

  useSettingsStore.getState().setSimulateErrors(true);
  await useSettingsStore.persist.rehydrate();
  expect(useSettingsStore.getState().simulateErrors).toBe(true);
});

test('remembers that the welcome screen was completed', async () => {
  expect(useSettingsStore.getState().hasSeenWelcome).toBe(false);
  useSettingsStore.getState().completeWelcome();
  const stored = await useSettingsStore.persist.getOptions().storage?.getItem('cooknote-settings');
  expect(stored?.state.hasSeenWelcome).toBe(true);
  await useSettingsStore.persist.rehydrate();
  expect(useSettingsStore.getState().hasSeenWelcome).toBe(true);
});
