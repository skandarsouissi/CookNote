import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';

export function LoadingScreen() {
  const { theme } = useTheme();

  return (
    <AppLayout title="CookNote" showHeader={false}>
      <View style={styles.content}>
        <ActivityIndicator
          accessibilityLabel="Chargement de CookNote"
          color={theme.colors.primary}
          size="large"
        />
        <AppText>Chargement de ton espace…</AppText>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    flex: 1,
    gap: 16,
    justifyContent: 'center',
  },
});
