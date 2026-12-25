import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export type TextFieldProps = TextInputProps;

export function TextField({ style, placeholderTextColor, ...props }: TextFieldProps) {
  const { theme } = useTheme();
  return (
    <TextInput
      {...props}
      placeholderTextColor={placeholderTextColor ?? theme.colors.mutedText}
      selectionColor={theme.colors.primary}
      underlineColorAndroid="transparent"
      style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border,
        color: theme.colors.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: { borderRadius: 15, borderWidth: 1, fontSize: 16, minHeight: 50,
    paddingHorizontal: 14, paddingVertical: 12 },
});
