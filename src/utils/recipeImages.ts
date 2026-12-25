import type { ImageSourcePropType } from 'react-native';

// Metro resolves each image at build time.
export const recipeImages: Readonly<Record<string, ImageSourcePropType | undefined>> = {
  'porridge-pommes': require('../../assets/images/porridge-pommes.png') as ImageSourcePropType,
  'pancakes-banane': require('../../assets/images/pancakes-banane.png') as ImageSourcePropType,
  'tartines-avocat': require('../../assets/images/tartines-avocat.png') as ImageSourcePropType,
  'omelette-champignons': require('../../assets/images/omelette-champignons.png') as ImageSourcePropType,
  'salade-pois-chiches': require('../../assets/images/salade-pois-chiches.png') as ImageSourcePropType,
  'veloute-carottes': require('../../assets/images/veloute-carottes.png') as ImageSourcePropType,
  'sandwich-poulet': require('../../assets/images/sandwich-poulet.png') as ImageSourcePropType,
  'taboule': require('../../assets/images/taboule.png') as ImageSourcePropType,
  'pates-tomate': require('../../assets/images/pates-tomate.png') as ImageSourcePropType,
  'curry-lentilles': require('../../assets/images/curry-lentilles.png') as ImageSourcePropType,
  'saumon-citron': require('../../assets/images/saumon-citron.png') as ImageSourcePropType,
  'pizza-vegetale': require('../../assets/images/pizza-vegetale.png') as ImageSourcePropType,
  'mousse-chocolat': require('../../assets/images/mousse-chocolat.png') as ImageSourcePropType,
  'salade-fruits': require('../../assets/images/salade-fruits.png') as ImageSourcePropType,
  'muffins-myrtilles': require('../../assets/images/muffins-myrtilles.png') as ImageSourcePropType,
  'pommes-roties': require('../../assets/images/pommes-roties.png') as ImageSourcePropType,
  'houmous': require('../../assets/images/houmous.png') as ImageSourcePropType,
  'billes-avoine': require('../../assets/images/billes-avoine.png') as ImageSourcePropType,
  'chips-pita': require('../../assets/images/chips-pita.png') as ImageSourcePropType,
  'yaourt-fruits': require('../../assets/images/yaourt-fruits.png') as ImageSourcePropType,
};

