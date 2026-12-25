import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Pressable, StyleSheet } from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { BrandMark } from '@/components/atoms/BrandMark';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function renderBrandTitle() {
  return <BrandMark />;
}

export function RootNavigator() {
  const isAuthenticated = useAuthStore((state) => state.user !== null);
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}>
        {!isAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthStack}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="AppTabs"
              component={AppTabs}
              options={({ navigation }) => ({
                headerTitle: renderBrandTitle,
                headerRight: () => (
                  <Pressable accessibilityRole="button" accessibilityLabel="Ouvrir le profil"
                    onPress={() => navigation.navigate('Profile')}
                    style={({ pressed }) => [styles.profile, { backgroundColor: theme.colors.soft, opacity: pressed ? 0.7 : 1 }]}>
                    <AppIcon name="profile" color={theme.colors.primary} size={20} />
                    <AppText variant="label" style={{ color: theme.colors.primary }}>Profil</AppText>
                  </Pressable>
                ),
              })}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'Profil' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 18, paddingHorizontal: 12, minHeight: 38 },
});
