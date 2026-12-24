import { createMMKV } from 'react-native-mmkv';

import type { ThemeMode } from './types';

const storage = createMMKV({ id: 'cooknote-theme' });
const themeModeKey = 'theme-mode';

export function readStoredThemeMode(): ThemeMode | undefined {
  const savedMode = storage.getString(themeModeKey);

  if (savedMode === 'light' || savedMode === 'dark') {
    return savedMode;
  }

  return undefined;
}

export function saveThemeMode(mode: ThemeMode): void {
  storage.set(themeModeKey, mode);
}
