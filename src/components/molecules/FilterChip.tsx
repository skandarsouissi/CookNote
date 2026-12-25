import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';

interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function FilterChip({ label, selected, onPress }: FilterChipProps) {
  const { theme } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [styles.chip, {
        backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        opacity: pressed ? 0.75 : 1,
      }]}>
      <AppText variant="label" style={{ color: selected ? theme.colors.onPrimary : theme.colors.text }}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 24, borderWidth: 1, minHeight: 40, justifyContent: 'center', paddingHorizontal: 14 },
});
