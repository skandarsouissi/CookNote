# CookNote — Rapport technique

## Présentation

CookNote est une application de cuisine locale pour Android. Le projet utilise React Native CLI 0.89.1, React, TypeScript, React Navigation, Zustand et React Native MMKV. Une interface web de démonstration existe également avec Vite et React.

## Architecture

| Emplacement | Rôle |
| --- | --- |
| `App.tsx` | Point d’entrée de l’interface native, thème et attente de la réhydratation |
| `src/screens/` | Connexion, inscription, profil, découverte, catégories, détails, recettes personnelles et courses |
| `src/components/atoms/` | Boutons, textes, champs et cartes réutilisables |
| `src/components/molecules/` | Groupes de champs et éléments d’interface composés |
| `src/components/organisms/` | En-tête et états vide, chargement et erreur |
| `src/components/templates/AppLayout.tsx` | Structure commune des écrans |
| `src/navigation/` | Navigation typée et onglets |
| `src/store/` | États Zustand, actions, sélecteurs et adaptateur de persistance |
| `src/theme/` | Couleurs, contexte et préférence de thème |
| `src/hooks/` | Accès au thème et état de réhydratation |
| `src/types/index.ts` | Types métier |
| `src/utils/` | Fonctions auxiliaires |
| `src/repositories/recipeRepository.ts` | Accès asynchrone au catalogue local |
| `assets/data/recipes.json` | Catalogue initial de 20 recettes |
| `assets/images/` | 20 illustrations locales associées au catalogue |

Les écrans utilisent les actions de Zustand. L’adaptateur de stockage se trouve dans `src/store/storage.ts`. L’alias `@/` pointe vers `src/` grâce à TypeScript et Babel.

## Données locales

Sur Android, MMKV est utilisé comme stockage clé-valeur. Il n’existe pas de fichier `users.json` à modifier ni de serveur de base de données. Zustand sérialise l’état persistant en JSON via `createJSONStorage`, puis l’adaptateur le transmet à MMKV.

| Emplacement dans le code | Identifiant MMKV | Clé | Contenu |
| --- | --- | --- | --- |
| `src/store/useAuthStore.ts` | `cooknote-app` | `cooknote-auth` | Liste des comptes et utilisateur de la session |
| `src/store/useRecipesStore.ts` | `cooknote-app` | `cooknote-recipes` | Recettes personnelles par utilisateur |
| `src/store/useFavoritesStore.ts` | `cooknote-app` | `cooknote-favorites` | Identifiants des favoris par utilisateur |
| `src/store/useShoppingStore.ts` | `cooknote-app` | `cooknote-shopping` | Articles de courses par utilisateur |
| `src/store/useSettingsStore.ts` | `cooknote-app` | `cooknote-settings` | Préférence de simulation des erreurs |
| `src/theme/themeStorage.ts` | `cooknote-theme` | `theme-mode` | Mode `light` ou `dark` |

Le contenu de `cooknote-auth` est un objet JSON sérialisé avec les propriétés `state` et `version`. Dans `state`, `accounts` contient les comptes et `user` représente la session courante. Les comptes comprennent les données utilisateur, un sel et un hash de mot de passe. Le statut temporaire et les messages d’erreur ne sont pas persistés.

Les fichiers physiques sont gérés par MMKV dans le stockage privé de l’application Android. Les noms et chemins physiques dépendent de la bibliothèque et de l’appareil.

La version web dans `App.web.tsx` utilise le stockage local du navigateur avec les clés `cooknote-web-accounts`, `cooknote-web-session` et `cooknote-web-theme`. Les données du navigateur et de l’émulateur sont indépendantes.

## Fonctionnement

1. Au lancement, Zustand restaure l’état enregistré dans MMKV.
2. `useAuthHydration` indique si la restauration est terminée. `App.tsx` affiche `LoadingScreen` pendant l’attente.
3. `RootNavigator` affiche la navigation d’authentification ou les onglets selon la présence d’un utilisateur.
4. Les actions d’inscription et de connexion mettent à jour le store. La persistance enregistre les données sélectionnées.
5. Le profil permet de changer le thème et de se déconnecter.

Le chargement visible est un écran React Native. Le maintien explicite d’un splash natif jusqu’à la fin de la réhydratation reste à confirmer ou à compléter.

## État fonctionnel

Sur l’émulateur Pixel 4, les essais ont montré l’inscription, les messages de validation des champs, le refus d’un e-mail déjà utilisé, le message générique de connexion incorrecte, le bouton d’affichage du mot de passe et la reprise de session après redémarrage. Le stockage des données de mot de passe n’a pas été vérifié par ces essais visuels.

Les quatre onglets sont Découvrir, Mes recettes, Courses et Carnet. Les trois premiers disposent des fonctionnalités décrites ci-dessous. Carnet reste un écran provisoire. Les types métier sont définis dans `src/types/index.ts`.

## Semaine 2 — Catalogue et gestion des recettes

### Catalogue et dépôt

Le fichier `assets/data/recipes.json` contient 20 recettes réparties entre petit-déjeuner, déjeuner, dîner, dessert et snack. Les images sont associées aux identifiants dans `src/utils/recipeImages.ts` par des appels `require()` statiques. Le garde `isRecipe` vérifie les données à l’exécution.

`recipeRepository` propose `getAll`, `getById`, `getByCategory`, `search` et `getRandom`. Chaque demande attend entre 300 et 800 ms. Une recette absente provoque une `RecipeNotFoundError`. Le mode « Simuler des erreurs » du profil fait échouer chaque troisième demande pendant son activation.

### État et persistance

`useRecipesStore` charge le catalogue et gère la création, la modification et la suppression des recettes personnelles. Seules les recettes personnelles sont persistées dans ce store. `useFavoritesStore` conserve les identifiants des favoris et `useShoppingStore` conserve les articles associés à leur recette. Les données personnelles sont regroupées par identifiant utilisateur.

Les écrans utilisent les sélecteurs et actions Zustand. Les lectures de plusieurs valeurs utilisent `useShallow`. Le chemin d’accès aux données du catalogue suit cette organisation

```text
Écran → store Zustand → recipeRepository → recipes.json
                     → persist → adaptateur MMKV
```

### Écrans

- **Découvrir** affiche une recette du jour, un tirage supplémentaire, une grille de catégories à deux colonnes, une recherche par titre ou ingrédient avec un délai de 400 ms et des filtres de difficulté et de durée.
- **Catégorie** affiche les recettes correspondantes. **Détail** permet de choisir de 1 à 8 personnes, d’ajouter un favori et de transférer les ingrédients aux courses.
- **Mes recettes** propose les segments Favoris et Créées par moi. Le formulaire permet de créer et modifier une recette avec ingrédients et étapes dynamiques. La suppression demande une confirmation.
- **Courses** utilise une `SectionList` regroupée par recette. Le compteur affiche les articles achetés. L’utilisateur peut cocher les articles, supprimer les cochés ou vider la liste après confirmation.
- Les écrans de recettes présentent des états de chargement, d’absence de résultats et d’erreur avec une action de nouvelle tentative lorsque le chargement échoue.

Les quantités sont recalculées par `scaleQuantity`. La référence choisie est de deux personnes pour les recettes du catalogue et les recettes personnelles.

### Vérifications de la semaine 2

La dernière exécution de `npm test -- --runInBand` a réussi avec 10 suites et 60 tests. Les tests couvrent notamment le catalogue, les filtres, les formulaires, les stores, les sélecteurs, les portions et le regroupement des courses. Des essais sur Pixel 4 ont vérifié la navigation, le recalcul des portions, les favoris, la création et la modification d’une recette, la suppression et les courses. Les données fictives ajoutées pendant ces essais ont été retirées.

ESLint n’a signalé aucune erreur sur les fichiers contrôlés à la dernière étape, avec cinq avertissements. Le contrôle TypeScript global signale encore deux erreurs de typage dans les fichiers web `App.web.tsx` et `src/utils/passwordHash.web.ts`. La validation TypeScript globale reste donc incomplète.

## Identité visuelle et accueil

La palette olive, crème et terracotta est définie dans `src/theme/themes.ts`. Les composants partagés harmonisent les boutons, les champs, les cartes et les icônes. L’écran de bienvenue s’affiche lors de la première utilisation et sa validation est conservée dans les paramètres locaux. Les écrans de lancement et les icônes ont été adaptés pour Android et iOS.

Après ces améliorations, la compilation Android a réussi et le rendu a été vérifié sur émulateur. Les 61 tests Jest passent. ESLint signale des avertissements sans erreur. Les deux erreurs TypeScript web mentionnées précédemment restent présentes. La compilation iOS reste à vérifier sur macOS.

## Exécution sur Windows

Depuis le dossier CookNote, lancer `npm start` dans un terminal et `npm run android` dans un second. Pour la démonstration web, lancer `npm run web` et ouvrir `http://127.0.0.1:5174/`.

## Pour l’oral

React Native affiche les composants sur Android. Zustand conserve l’état de l’application en mémoire et son middleware persist enregistre une partie de cet état dans MMKV. MMKV conserve les données localement après la fermeture. React Navigation choisit les écrans selon la session. Le contexte de thème transmet les couleurs aux composants.
