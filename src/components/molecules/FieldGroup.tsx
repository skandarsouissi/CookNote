import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { TextField, type TextFieldProps } from '@/components/atoms/TextField';
import { useTheme } from '@/hooks/useTheme';

export interface FieldGroupProps extends TextFieldProps {
  label: string;
  error?: string;
}

export function FieldGroup({ label, error, style, ...inputProps }: FieldGroupProps) {
  const { theme } = useTheme();
  return (
    <View style={styles.group}>
      <AppText variant="label">{label}</AppText>
      <TextField accessibilityLabel={label} {...inputProps}
        style={[styles.input, error ? { borderColor: theme.colors.danger } : undefined, style]} />
      {error ? <AppText accessibilityRole="alert" variant="caption" style={{ color: theme.colors.danger }}>{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({ group: { gap: 6 }, input: { width: '100%' } });
