# CookNote — Rapport technique

## Présentation

CookNote est une application de cuisine locale pour Android. Le projet utilise React Native CLI 0.89.1, React, TypeScript, React Navigation, Zustand et React Native MMKV. Une interface web de démonstration existe également avec Vite et React.

## Architecture

| Emplacement | Rôle |
| --- | --- |
| `App.tsx` | Point d’entrée de l’interface native, thème et attente de la réhydratation |
| `src/screens/` | Écrans de connexion, inscription, profil et écrans provisoires |
| `src/components/atoms/` | Boutons, textes, champs et cartes réutilisables |
| `src/components/molecules/` | Groupes de champs et éléments d’interface composés |
| `src/components/organisms/` | En-tête et état vide |
| `src/components/templates/AppLayout.tsx` | Structure commune des écrans |
| `src/navigation/` | Navigation typée et onglets |
| `src/store/` | État d’authentification et adaptateur de persistance |
| `src/theme/` | Couleurs, contexte et préférence de thème |
| `src/hooks/` | Accès au thème et état de réhydratation |
| `src/types/index.ts` | Types métier |
| `src/utils/` | Fonctions auxiliaires |
| `src/repositories/` | Dossier réservé, sans dépôt métier implémenté |

Les écrans utilisent les actions de Zustand. L’adaptateur de stockage se trouve dans `src/store/storage.ts`. L’alias `@/` pointe vers `src/` grâce à TypeScript et Babel.

## Données locales

Sur Android, MMKV est utilisé comme stockage clé-valeur. Il n’existe pas de fichier `users.json` à modifier ni de serveur de base de données. Zustand sérialise l’état persistant en JSON via `createJSONStorage`, puis l’adaptateur le transmet à MMKV.

| Emplacement dans le code | Identifiant MMKV | Clé | Contenu |
| --- | --- | --- | --- |
| `src/store/useAuthStore.ts` | `cooknote-app` | `cooknote-auth` | Liste des comptes et utilisateur de la session |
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

Les quatre onglets sont Découvrir, Mes recettes, Courses et Carnet. Les écrans de contenu sont encore principalement des écrans provisoires. Les types Recipe, Ingredient, Category, Difficulty, User, ShoppingItem et JournalEntry sont définis dans `src/types/index.ts`. La persistance des recettes, courses et notes n’est pas encore implémentée.

## Exécution sur Windows

Depuis le dossier CookNote, lancer `npm start` dans un terminal et `npm run android` dans un second. Pour la démonstration web, lancer `npm run web` et ouvrir `http://127.0.0.1:5174/`.

## Pour l’oral

React Native affiche les composants sur Android. Zustand conserve l’état de l’application en mémoire et son middleware persist enregistre une partie de cet état dans MMKV. MMKV conserve les données localement après la fermeture. React Navigation choisit les écrans selon la session. Le contexte de thème transmet les couleurs aux composants.
