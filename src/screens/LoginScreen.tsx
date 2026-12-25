import { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { FieldGroup } from '@/components/molecules/FieldGroup';
import { AuthIntro } from '@/components/organisms/AuthIntro';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthStackParamList } from '@/navigation/types';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: LoginScreenProps) {
  const { login, status, error } = useAuthStore(
    useShallow((state) => ({
      login: state.login,
      status: state.status,
      error: state.error,
    })),
  );
  const loginError =
    status === 'error' && error === 'Identifiants incorrects' ? error : null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();

  const handleLogin = async () => {
    const hasEmail = email.trim().length > 0;
    const hasPassword = password.length > 0;
    setEmailError(hasEmail ? undefined : 'Saisis ton adresse e-mail.');
    setPasswordError(hasPassword ? undefined : 'Saisis ton mot de passe.');

    if (!hasEmail || !hasPassword) {
      return;
    }

    await login(email, password);
  };

  return (
    <AppLayout title="Connexion" showHeader={false}>
      <AuthIntro title="Heureux de te revoir" subtitle="Retrouve tes recettes et tes listes de cuisine." />
      <View style={{ gap: 16 }}>
        <FieldGroup
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={emailError}
        />
        <FieldGroup
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!isPasswordVisible}
          autoCapitalize="none"
          autoComplete="current-password"
          error={passwordError}
        />
        <AppButton
          title={isPasswordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onPress={() => setPasswordVisible((visible) => !visible)}
          variant="secondary"
        />
        {loginError ? (
          <AppText accessibilityRole="alert" style={{ color: '#C62828' }}>
            {loginError}
          </AppText>
        ) : null}
        <AppButton
          title={status === 'loading' ? 'Connexion…' : 'Se connecter'}
          onPress={handleLogin}
          disabled={status === 'loading'}
        />
        <AppButton
          title="Créer un compte"
          onPress={() => navigation.navigate('Register')}
          variant="secondary"
        />
      </View>
    </AppLayout>
  );
}
