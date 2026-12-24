import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';

export interface AppHeaderAction {
  label: string;
  onPress: () => void;
}

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  action?: AppHeaderAction;
}

export function AppHeader({ title, subtitle, action }: AppHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.copy}>
        <AppText variant="title">{title}</AppText>
        {subtitle ? <AppText variant="caption">{subtitle}</AppText> : null}
      </View>
      {action ? (
        <AppButton
          title={action.label}
          onPress={action.onPress}
          variant="secondary"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
});
