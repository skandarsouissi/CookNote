import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';

interface LoadingStateProps {
  message: string;
}

export function LoadingState({ message }: LoadingStateProps) {
  const { theme } = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={styles.row}>
      <ActivityIndicator color={theme.colors.primary} />
      <AppText>{message}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
});
