import React, {
  createContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';

import { readStoredThemeMode, saveThemeMode } from './themeStorage';
import { darkTheme, lightTheme } from './themes';
import type { AppTheme, ThemeMode } from './types';

export interface ThemeContextValue {
  mode: ThemeMode;
  theme: AppTheme;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);

export function ThemeProvider({ children }: PropsWithChildren) {
  const deviceMode = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(
    () => readStoredThemeMode() ?? (deviceMode === 'dark' ? 'dark' : 'light'),
  );

  const setMode = (nextMode: ThemeMode) => {
    saveThemeMode(nextMode);
    setModeState(nextMode);
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      theme: mode === 'dark' ? darkTheme : lightTheme,
      setMode,
      toggleMode: () => setMode(mode === 'dark' ? 'light' : 'dark'),
    }),
    [mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
