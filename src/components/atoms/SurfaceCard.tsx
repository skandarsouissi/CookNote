import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export function SurfaceCard({ style, ...props }: ViewProps) {
  const { theme } = useTheme();
  return (
    <View {...props} style={[
      styles.card,
      { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
      style,
    ]} />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22, borderWidth: 1, padding: 16,
    shadowColor: '#26382A', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 2,
  },
});
