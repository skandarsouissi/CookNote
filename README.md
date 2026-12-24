# CookNote

CookNote est une application Android locale de recettes, réalisée avec React Native CLI et TypeScript. Le projet sert de support pédagogique : les étapes d’architecture et leurs choix sont expliqués au fur et à mesure.

## Prérequis

- Node.js 22.11 ou plus récent et npm
- Android Studio avec le SDK Android configuré
- Un émulateur Android démarré ou un appareil Android connecté

Consulte le guide officiel [Configurer l’environnement React Native](https://reactnative.dev/docs/set-up-your-environment) et choisis l’environnement **React Native CLI** pour Windows et Android.

## Démarrer sur Android

Depuis le dossier du projet :

```powershell
npm install
npm start
```

Dans un second terminal PowerShell, lance l’application :

```powershell
npm run android
```

## Structure

Le code de l’application sera organisé dans `src/` : composants, écrans, navigation, données locales, état, thème et types. L’alias TypeScript et Babel `@/` pointe vers `src/` (par exemple `@/components/Button`).

## Portée

La première version est conçue pour fonctionner sans serveur. Les fonctionnalités seront ajoutées étape par étape dans le cadre du projet scolaire.
