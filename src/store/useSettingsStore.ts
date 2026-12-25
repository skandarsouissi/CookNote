import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createMmkvJsonStorage } from './storage';

interface SettingsState {
  simulateErrors: boolean;
  hasSeenWelcome: boolean;
}

interface SettingsActions {
  setSimulateErrors: (enabled: boolean) => void;
  completeWelcome: () => void;
}

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      simulateErrors: false,
      hasSeenWelcome: false,
      setSimulateErrors: (simulateErrors) => set({ simulateErrors }),
      completeWelcome: () => set({ hasSeenWelcome: true }),
    }),
    {
      name: 'cooknote-settings',
      storage: createMmkvJsonStorage<SettingsState>(),
      partialize: (state): SettingsState => ({
        simulateErrors: state.simulateErrors,
        hasSeenWelcome: state.hasSeenWelcome,
      }),
    },
  ),
);
