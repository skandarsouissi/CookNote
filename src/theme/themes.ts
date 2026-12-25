import type { AppTheme } from './types';

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: '#F7F5EF',
    surface: '#FFFEFA',
    text: '#23362B',
    mutedText: '#59685B',
    primary: '#365C43',
    border: '#E0E3D7',
    soft: '#E6EDDF',
    accent: '#A44930',
    onPrimary: '#FFFFFF',
    danger: '#A3322A',
  },
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#151D17',
    surface: '#202B23',
    text: '#F4F2E8',
    mutedText: '#B5C4B4',
    primary: '#B5D6A7',
    border: '#36473A',
    soft: '#2B3C2E',
    accent: '#F0A187',
    onPrimary: '#18291C',
    danger: '#FFB4A9',
  },
};
