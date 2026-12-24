import type { AppTheme } from './types';

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: '#FFF9F2',
    surface: '#FFFFFF',
    text: '#29251F',
    mutedText: '#6F685F',
    primary: '#B84B27',
    border: '#E8DED2',
  },
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#191714',
    surface: '#26221E',
    text: '#F8F1E8',
    mutedText: '#B9AEA1',
    primary: '#F18A5D',
    border: '#403931',
  },
};
