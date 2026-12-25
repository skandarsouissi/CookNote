import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/hooks/useTheme';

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
  const { theme } = useTheme();
  const back = action?.label === 'Retour';
  return (
    <View style={styles.header}>
      {back && action ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={action.onPress}
          style={({ pressed }) => [styles.back, { backgroundColor: theme.colors.soft, opacity: pressed ? 0.7 : 1 }]}>
          <AppIcon name="back" color={theme.colors.primary} size={22} />
        </Pressable>
      ) : null}
      <View style={styles.copy}>
        <AppText variant="title" accessibilityRole="header">{title}</AppText>
        {subtitle ? <AppText variant="caption">{subtitle}</AppText> : null}
      </View>
      {!back && action ? (
        <Pressable accessibilityRole="button" onPress={action.onPress}
          style={[styles.back, { backgroundColor: theme.colors.soft }]}>
          <AppText variant="label">{action.label}</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: 64, paddingHorizontal: 20, paddingTop: 8 },
  copy: { flex: 1, gap: 2 },
  back: { minWidth: 44, minHeight: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
