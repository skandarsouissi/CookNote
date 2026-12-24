import { RootNavigator } from '@/navigation/RootNavigator';
import { useAuthHydration } from '@/hooks/useAuthHydration';
import { LoadingScreen } from '@/screens/LoadingScreen';
import { ThemeProvider } from '@/theme/ThemeContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function AppContent() {
  const isHydrated = useAuthHydration();

  return isHydrated ? <RootNavigator /> : <LoadingScreen />;
}

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
