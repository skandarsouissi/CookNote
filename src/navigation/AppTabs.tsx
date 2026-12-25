import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppIcon, type AppIconName } from '@/components/atoms/AppIcon';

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

const tabSymbols: Record<keyof AppTabParamList, AppIconName> = {
  Discover: 'discover',
  MyRecipes: 'recipes',
  Shopping: 'shopping',
  Journal: 'journal',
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
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarLabel: tabLabels[route.name],
        tabBarIcon: ({ color, size }) => (
          <AppIcon name={tabSymbols[route.name]} color={color} size={size} />
        ),
      })}>
      <Tabs.Screen name="Discover" component={DiscoverStackNavigator} />
      <Tabs.Screen name="MyRecipes" component={RecipesStackNavigator} />
      <Tabs.Screen name="Shopping" component={ShoppingStackNavigator} />
      <Tabs.Screen name="Journal" component={JournalStackNavigator} />
    </Tabs.Navigator>
  );
}
