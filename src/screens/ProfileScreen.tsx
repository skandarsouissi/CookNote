import { View } from 'react-native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';

export function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { mode, toggleMode } = useTheme();

  return (
    <AppLayout title="Profil" showHeader={false}>
      <View style={{ gap: 16 }}>
        <AppText variant="title">{user?.name ?? 'Utilisateur'}</AppText>
        {user ? <AppText>{user.email}</AppText> : null}
        <AppButton
          title={`Activer le thème ${mode === 'dark' ? 'clair' : 'sombre'}`}
          onPress={toggleMode}
          variant="secondary"
        />
        <AppButton title="Se déconnecter" onPress={logout} />
      </View>
    </AppLayout>
  );
}
