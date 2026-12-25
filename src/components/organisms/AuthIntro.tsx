import { StyleSheet, View } from 'react-native';
import { BrandMark } from '@/components/atoms/BrandMark';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';

interface AuthIntroProps {
  title: string;
  subtitle: string;
}

export function AuthIntro({ title, subtitle }: AuthIntroProps) {
  const { theme } = useTheme();
  return (
    <View style={styles.intro}>
      <BrandMark />
      <View style={[styles.rule, { backgroundColor: theme.colors.accent }]} />
      <AppText variant="display" accessibilityRole="header">{title}</AppText>
      <AppText style={{ color: theme.colors.mutedText }}>{subtitle}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 10, paddingTop: 16, paddingBottom: 12 },
  rule: { width: 36, height: 3, borderRadius: 3, marginTop: 14 },
});
