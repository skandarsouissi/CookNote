import { StyleSheet, Text, type TextProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export type AppTextVariant = 'display' | 'title' | 'heading' | 'body' | 'caption' | 'label';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
}

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  const { theme } = useTheme();
  return (
    <Text
      {...props}
      style={[
        { color: variant === 'caption' ? theme.colors.mutedText : theme.colors.text },
        styles[variant],
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  display: { fontSize: 36, lineHeight: 41, fontWeight: '700', letterSpacing: -1.5 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.9 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.35 },
  body: { fontSize: 16, lineHeight: 23 },
  caption: { fontSize: 13, lineHeight: 19 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
});
