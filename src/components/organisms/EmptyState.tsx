import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { SurfaceCard } from '@/components/atoms/SurfaceCard';
import { useTheme } from '@/hooks/useTheme';

export interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function EmptyState({ title, message, actionLabel, onActionPress }: EmptyStateProps) {
  const { theme } = useTheme();
  return (
    <SurfaceCard style={styles.card}>
      <View style={[styles.icon, { backgroundColor: theme.colors.soft }]}>
        <AppIcon name="leaf" color={theme.colors.primary} size={28} />
      </View>
      <AppText variant="heading" style={styles.center}>{title}</AppText>
      <AppText variant="caption" style={styles.center}>{message}</AppText>
      {actionLabel && onActionPress ? <AppButton title={actionLabel} onPress={onActionPress} variant="secondary" /> : null}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 10, paddingVertical: 24 },
  icon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
