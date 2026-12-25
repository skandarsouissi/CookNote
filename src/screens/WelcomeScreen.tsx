import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppIcon, type AppIconName } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { BrandMark } from '@/components/atoms/BrandMark';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/hooks/useTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { useSettingsStore } from '@/store/useSettingsStore';
import { recipeImages } from '@/utils/recipeImages';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;
const features: readonly { icon: AppIconName; label: string }[] = [
  { icon: 'discover', label: 'Explorer des recettes' },
  { icon: 'heart', label: 'Garder tes favoris' },
  { icon: 'shopping', label: 'Préparer tes courses' },
];

export function WelcomeScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const completeWelcome = useSettingsStore((state) => state.completeWelcome);
  const continueTo = (screen: 'Login' | 'Register') => {
    completeWelcome();
    navigation.replace(screen);
  };
  const image = recipeImages['porridge-pommes'];

  return (
    <AppLayout title="Bienvenue" showHeader={false}>
      <BrandMark />
      {image ? <Image source={image} style={styles.image} resizeMode="cover" /> : null}
      <View style={styles.copy}>
        <AppText variant="display" accessibilityRole="header">Ta cuisine, à portée de main</AppText>
        <AppText variant="caption">Découvre des idées gourmandes et organise tes repas dans ton espace personnel.</AppText>
      </View>
      <View style={styles.copy}>
        {features.map((feature) => (
          <View key={feature.label} style={styles.feature}>
            <AppIcon name={feature.icon} color={theme.colors.primary} size={20} />
            <AppText variant="label">{feature.label}</AppText>
          </View>
        ))}
      </View>
      <AppButton title="Se connecter" onPress={() => continueTo('Login')} />
      <AppButton title="Créer un compte" variant="secondary" onPress={() => continueTo('Register')} />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 190, borderRadius: 24 },
  copy: { gap: 8 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});