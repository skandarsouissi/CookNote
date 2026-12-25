import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { AppText } from './AppText';
import { AppIcon, type AppIconName } from './AppIcon';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  icon?: AppIconName;
}

export function AppButton({ title, onPress, variant = 'primary', disabled = false, icon }: AppButtonProps) {
  const { theme } = useTheme();
  const primary = variant === 'primary';
  const color = primary ? theme.colors.onPrimary : theme.colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: primary ? theme.colors.primary : theme.colors.soft,
          borderColor: primary ? theme.colors.primary : theme.colors.border,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}>
      {icon ? <AppIcon name={icon} color={color} size={19} /> : null}
      <AppText variant="label" style={{ color, flexShrink: 1, textAlign: 'center' }}>{title}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8,
    borderRadius: 16, borderWidth: 1, minHeight: 48, paddingHorizontal: 16, paddingVertical: 10,
  },
});
