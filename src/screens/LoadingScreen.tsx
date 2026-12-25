import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/hooks/useTheme';

export function LoadingScreen() {
  const { theme } = useTheme();
  return (
    <AppLayout title="CookNote" showHeader={false}>
      <View style={styles.content}>
        <View style={[styles.mark, { backgroundColor: theme.colors.primary }]}>
          <AppIcon name="leaf" color={theme.colors.onPrimary} size={44} />
        </View>
        <AppText variant="display">CookNote</AppText>
        <AppText variant="caption">Ton carnet de cuisine</AppText>
        <ActivityIndicator accessibilityLabel="Chargement de CookNote" color={theme.colors.primary} style={styles.spinner} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', flex: 1, gap: 8, justifyContent: 'center' },
  mark: { width: 80, height: 80, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  spinner: { marginTop: 20 },
});
