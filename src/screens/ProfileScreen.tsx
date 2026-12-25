import { StyleSheet, Switch, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { SurfaceCard } from '@/components/atoms/SurfaceCard';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';

export function ProfileScreen() {
  const { user, logout } = useAuthStore(
    useShallow((state) => ({ user: state.user, logout: state.logout })),
  );
  const { simulateErrors, setSimulateErrors } = useSettingsStore(
    useShallow((state) => ({
      simulateErrors: state.simulateErrors,
      setSimulateErrors: state.setSimulateErrors,
    })),
  );
  const { mode, toggleMode, theme } = useTheme();

  return (
    <AppLayout title="Profil" showHeader={false}>
      <View style={styles.content}>
        <SurfaceCard style={styles.identity}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.soft }]}>
            <AppIcon name="profile" color={theme.colors.primary} size={30} />
          </View>
          <View style={styles.settingText}>
            <AppText variant="heading">{user?.name ?? 'Utilisateur'}</AppText>
            {user ? <AppText variant="caption">{user.email}</AppText> : null}
          </View>
        </SurfaceCard>
        <SectionHeading title="Paramètres" />
        <SurfaceCard style={styles.settingRow}>
          <View style={styles.settingText}>
            <AppText variant="label">Thème sombre</AppText>
            <AppText variant="caption">Ajuster l’apparence de CookNote.</AppText>
          </View>
          <Switch accessibilityLabel="Thème sombre" value={mode === 'dark'} onValueChange={toggleMode}
            trackColor={{ true: theme.colors.primary }} />
        </SurfaceCard>
        <SurfaceCard style={styles.settingRow}>
          <View style={styles.settingText}>
            <AppText>Simuler des erreurs</AppText>
            <AppText variant="caption">
              Une demande de recettes sur trois échoue.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Simuler des erreurs"
            value={simulateErrors}
            onValueChange={setSimulateErrors}
          />
        </SurfaceCard>
        <AppButton title="Se déconnecter" onPress={logout} variant="secondary" />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 58, height: 58, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  settingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  settingText: {
    flex: 1,
    gap: 4,
  },
});
