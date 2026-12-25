import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/atoms/AppButton';
import { CategoryScreen } from '@/screens/CategoryScreen';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { NavigationPlaceholder } from '@/screens/NavigationPlaceholder';
import { RecipeDetailsScreen } from '@/screens/RecipeDetailsScreen';
import { RecipeFormScreen } from '@/screens/RecipeFormScreen';
import { ShoppingScreen } from '@/screens/ShoppingScreen';
import type {
  DiscoverStackParamList,
  JournalStackParamList,
  RecipesStackParamList,
  ShoppingStackParamList,
} from './types';

const DiscoverStack = createNativeStackNavigator<DiscoverStackParamList>();
const RecipesStack = createNativeStackNavigator<RecipesStackParamList>();
const ShoppingStack = createNativeStackNavigator<ShoppingStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();

type DiscoverDetailsProps = NativeStackScreenProps<
  DiscoverStackParamList,
  'RecipeDetails'
>;
type RecipesDetailsProps = NativeStackScreenProps<
  RecipesStackParamList,
  'SavedRecipeDetails'
>;
type ShoppingDetailsProps = NativeStackScreenProps<
  ShoppingStackParamList,
  'ShoppingItemDetails'
>;
type JournalHomeProps = NativeStackScreenProps<
  JournalStackParamList,
  'JournalHome'
>;
type JournalDetailsProps = NativeStackScreenProps<
  JournalStackParamList,
  'JournalEntryDetails'
>;

function DiscoverRecipeDetailsScreen({ route, navigation }: DiscoverDetailsProps) {
  return (
    <RecipeDetailsScreen recipeId={route.params.recipeId} onBack={() => navigation.goBack()} />
  );
}

function SavedRecipeDetailsScreen({ route, navigation }: RecipesDetailsProps) {
  return (
    <RecipeDetailsScreen recipeId={route.params.recipeId} onBack={() => navigation.goBack()} />
  );
}

function ShoppingItemDetailsScreen({ route }: ShoppingDetailsProps) {
  return (
    <NavigationPlaceholder
      title="Article de courses"
      description={`Identifiant d’article : ${route.params.itemId}`}
    />
  );
}

function JournalHomeScreen({ navigation }: JournalHomeProps) {
  return (
    <NavigationPlaceholder
      title="Carnet"
      description="Les notes de tes essais en cuisine apparaîtront ici."
      action={
        <AppButton
          title="Ouvrir une note exemple"
          onPress={() =>
            navigation.navigate('JournalEntryDetails', { entryId: 'exemple' })
          }
        />
      }
    />
  );
}

function JournalEntryDetailsScreen({ route }: JournalDetailsProps) {
  return (
    <NavigationPlaceholder
      title="Note du carnet"
      description={`Identifiant de note : ${route.params.entryId}`}
    />
  );
}

export function DiscoverStackNavigator() {
  return (
    <DiscoverStack.Navigator screenOptions={{ headerShown: false }}>
      <DiscoverStack.Screen name="DiscoverHome" component={DiscoverScreen} />
      <DiscoverStack.Screen name="CategoryRecipes" component={CategoryScreen} />
      <DiscoverStack.Screen
        name="RecipeDetails"
        component={DiscoverRecipeDetailsScreen}
      />
    </DiscoverStack.Navigator>
  );
}

export function RecipesStackNavigator() {
  return (
    <RecipesStack.Navigator screenOptions={{ headerShown: false }}>
      <RecipesStack.Screen name="MyRecipesHome" component={MyRecipesScreen} />
      <RecipesStack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <RecipesStack.Screen
        name="SavedRecipeDetails"
        component={SavedRecipeDetailsScreen}
      />
    </RecipesStack.Navigator>
  );
}

export function ShoppingStackNavigator() {
  return (
    <ShoppingStack.Navigator screenOptions={{ headerShown: false }}>
      <ShoppingStack.Screen name="ShoppingHome" component={ShoppingScreen} />
      <ShoppingStack.Screen
        name="ShoppingItemDetails"
        component={ShoppingItemDetailsScreen}
      />
    </ShoppingStack.Navigator>
  );
}

export function JournalStackNavigator() {
  return (
    <JournalStack.Navigator screenOptions={{ headerShown: false }}>
      <JournalStack.Screen name="JournalHome" component={JournalHomeScreen} />
      <JournalStack.Screen
        name="JournalEntryDetails"
        component={JournalEntryDetailsScreen}
      />
    </JournalStack.Navigator>
  );
}
