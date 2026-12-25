export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  primary: string;
  border: string;
  soft: string;
  accent: string;
  onPrimary: string;
  danger: string;
}

export interface AppTheme {
  mode: ThemeMode;
  colors: ThemeColors;
}
