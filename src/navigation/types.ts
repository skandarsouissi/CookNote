import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  RecipeDetails: { recipeId: string };
};

export type RecipesStackParamList = {
  MyRecipesHome: undefined;
  SavedRecipeDetails: { recipeId: string };
};

export type ShoppingStackParamList = {
  ShoppingHome: undefined;
  ShoppingItemDetails: { itemId: string };
};

export type JournalStackParamList = {
  JournalHome: undefined;
  JournalEntryDetails: { entryId: string };
};

export type AppTabParamList = {
  Discover: NavigatorScreenParams<DiscoverStackParamList> | undefined;
  MyRecipes: NavigatorScreenParams<RecipesStackParamList> | undefined;
  Shopping: NavigatorScreenParams<ShoppingStackParamList> | undefined;
  Journal: NavigatorScreenParams<JournalStackParamList> | undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  AppTabs: NavigatorScreenParams<AppTabParamList> | undefined;
  Profile: undefined;
};
