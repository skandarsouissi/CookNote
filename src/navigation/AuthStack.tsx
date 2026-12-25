import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen } from '@/screens/LoginScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  const hasSeenWelcome = useSettingsStore((state) => state.hasSeenWelcome);
  return (
    <Stack.Navigator initialRouteName={hasSeenWelcome ? 'Login' : 'Welcome'} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}
