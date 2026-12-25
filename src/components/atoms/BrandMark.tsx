import { StyleSheet, View } from 'react-native';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { useTheme } from '@/hooks/useTheme';

export function BrandMark() {
  const { theme } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.mark, { backgroundColor: theme.colors.primary }]}>
        <AppIcon name="leaf" color={theme.colors.onPrimary} size={22} />
      </View>
      <AppText variant="heading">CookNote</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
