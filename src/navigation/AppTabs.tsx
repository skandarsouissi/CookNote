import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import {
  DiscoverStackNavigator,
  JournalStackNavigator,
  RecipesStackNavigator,
  ShoppingStackNavigator,
} from './TabStacks';
import type { AppTabParamList } from './types';
import { useTheme } from '@/hooks/useTheme';

const Tabs = createBottomTabNavigator<AppTabParamList>();

const tabLabels: Record<keyof AppTabParamList, string> = {
  Discover: 'Découvrir',
  MyRecipes: 'Mes recettes',
  Shopping: 'Courses',
  Journal: 'Carnet',
};

const tabSymbols: Record<keyof AppTabParamList, string> = {
  Discover: '⌕',
  MyRecipes: '♡',
  Shopping: '☷',
  Journal: '✎',
};

export function AppTabs() {
  const { theme } = useTheme();

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.mutedText,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarLabel: tabLabels[route.name],
        tabBarIcon: ({ color, size }) => (
          <Text style={{ color, fontSize: size }}>{tabSymbols[route.name]}</Text>
        ),
      })}>
      <Tabs.Screen name="Discover" component={DiscoverStackNavigator} />
      <Tabs.Screen name="MyRecipes" component={RecipesStackNavigator} />
      <Tabs.Screen name="Shopping" component={ShoppingStackNavigator} />
      <Tabs.Screen name="Journal" component={JournalStackNavigator} />
    </Tabs.Navigator>
  );
}
