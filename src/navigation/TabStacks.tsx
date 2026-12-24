import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/atoms/AppButton';
import { NavigationPlaceholder } from '@/screens/NavigationPlaceholder';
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

type DiscoverHomeProps = NativeStackScreenProps<
  DiscoverStackParamList,
  'DiscoverHome'
>;
type DiscoverDetailsProps = NativeStackScreenProps<
  DiscoverStackParamList,
  'RecipeDetails'
>;
type RecipesHomeProps = NativeStackScreenProps<
  RecipesStackParamList,
  'MyRecipesHome'
>;
type RecipesDetailsProps = NativeStackScreenProps<
  RecipesStackParamList,
  'SavedRecipeDetails'
>;
type ShoppingHomeProps = NativeStackScreenProps<
  ShoppingStackParamList,
  'ShoppingHome'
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

function DiscoverHomeScreen({ navigation }: DiscoverHomeProps) {
  return (
    <NavigationPlaceholder
      title="Découvrir"
      description="Les recettes à découvrir apparaîtront ici."
      action={
        <AppButton
          title="Ouvrir une recette exemple"
          onPress={() =>
            navigation.navigate('RecipeDetails', { recipeId: 'exemple' })
          }
        />
      }
    />
  );
}

function DiscoverRecipeDetailsScreen({ route }: DiscoverDetailsProps) {
  return (
    <NavigationPlaceholder
      title="Détail de la recette"
      description={`Identifiant de recette : ${route.params.recipeId}`}
    />
  );
}

function MyRecipesHomeScreen({ navigation }: RecipesHomeProps) {
  return (
    <NavigationPlaceholder
      title="Mes recettes"
      description="Tes recettes enregistrées apparaîtront ici."
      action={
        <AppButton
          title="Ouvrir une recette exemple"
          onPress={() =>
            navigation.navigate('SavedRecipeDetails', { recipeId: 'exemple' })
          }
        />
      }
    />
  );
}

function SavedRecipeDetailsScreen({ route }: RecipesDetailsProps) {
  return (
    <NavigationPlaceholder
      title="Recette enregistrée"
      description={`Identifiant de recette : ${route.params.recipeId}`}
    />
  );
}

function ShoppingHomeScreen({ navigation }: ShoppingHomeProps) {
  return (
    <NavigationPlaceholder
      title="Courses"
      description="Ta liste de courses apparaîtra ici."
      action={
        <AppButton
          title="Ouvrir un article exemple"
          onPress={() =>
            navigation.navigate('ShoppingItemDetails', { itemId: 'exemple' })
          }
        />
      }
    />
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
      <DiscoverStack.Screen name="DiscoverHome" component={DiscoverHomeScreen} />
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
      <RecipesStack.Screen name="MyRecipesHome" component={MyRecipesHomeScreen} />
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
      <ShoppingStack.Screen name="ShoppingHome" component={ShoppingHomeScreen} />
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
