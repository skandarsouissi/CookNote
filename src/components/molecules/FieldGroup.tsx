import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { TextField, type TextFieldProps } from '@/components/atoms/TextField';

export interface FieldGroupProps extends TextFieldProps {
  label: string;
  error?: string;
}

export function FieldGroup({ label, error, ...inputProps }: FieldGroupProps) {
  return (
    <View style={styles.group}>
      <AppText>{label}</AppText>
      <TextField
        accessibilityLabel={label}
        {...inputProps}
        style={styles.input}
      />
      {error ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  input: {
    width: '100%',
  },
  error: {
    color: '#C62828',
  },
});
