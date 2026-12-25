import React, { type PropsWithChildren } from 'react';
import ReactTestRenderer from 'react-test-renderer';

import App from '../App';
import { useAuthHydration } from '../src/hooks/useAuthHydration';
import { RootNavigator } from '../src/navigation/RootNavigator';
import { LoadingScreen } from '../src/screens/LoadingScreen';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: PropsWithChildren) => children,
}));
jest.mock('../src/theme/ThemeContext', () => ({
  ThemeProvider: ({ children }: PropsWithChildren) => children,
}));
jest.mock('../src/hooks/useAuthHydration', () => ({ useAuthHydration: jest.fn() }));
jest.mock('../src/navigation/RootNavigator', () => ({ RootNavigator: jest.fn(() => null) }));
jest.mock('../src/screens/LoadingScreen', () => ({ LoadingScreen: jest.fn(() => null) }));

beforeEach(() => {
  jest.clearAllMocks();
});

test('shows loading while the session is being restored', () => {
  jest.mocked(useAuthHydration).mockReturnValue(false);
  ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
  expect(LoadingScreen).toHaveBeenCalled();
  expect(RootNavigator).not.toHaveBeenCalled();
});

test('shows navigation after hydration', () => {
  jest.mocked(useAuthHydration).mockReturnValue(true);
  ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
  expect(RootNavigator).toHaveBeenCalled();
  expect(LoadingScreen).not.toHaveBeenCalled();
});
