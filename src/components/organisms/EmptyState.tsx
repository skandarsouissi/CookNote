import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { SurfaceCard } from '@/components/atoms/SurfaceCard';

export interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onActionPress,
}: EmptyStateProps) {
  return (
    <SurfaceCard>
      <View style={styles.content}>
        <AppText variant="title">{title}</AppText>
        <AppText>{message}</AppText>
        {actionLabel && onActionPress ? (
          <AppButton title={actionLabel} onPress={onActionPress} />
        ) : null}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'flex-start',
    gap: 12,
  },
});
