import { Text, type TextProps } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export type AppTextVariant = 'title' | 'body' | 'caption';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
}

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  const { theme } = useTheme();
  const variantStyle = {
    title: { fontSize: 26, fontWeight: '700' as const },
    body: { fontSize: 16, fontWeight: '400' as const },
    caption: { fontSize: 13, fontWeight: '400' as const },
  }[variant];

  return (
    <Text
      {...props}
      style={[{ color: theme.colors.text }, variantStyle, style]}
    />
  );
}
