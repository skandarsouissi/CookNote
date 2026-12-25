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

type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmation?: string;
  form?: string;
}

const emailPattern = /^\S+@\S+\.\S+$/;
const emailUsedMessage = 'Cette adresse e-mail est déjà utilisée.';
const passwordLengthMessage =
  'Le mot de passe doit contenir au moins 8 caractères.';

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { register, status } = useAuthStore(
    useShallow((state) => ({ register: state.register, status: state.status })),
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});

  const handleRegister = async () => {
    const nextErrors: RegisterErrors = {};
    const trimmedName = name.trim();
    const normalizedEmail = email.trim();

    if (trimmedName.length === 0) {
      nextErrors.name = 'Saisis ton nom.';
    }
    if (normalizedEmail.length === 0) {
      nextErrors.email = 'Saisis ton adresse e-mail.';
    } else if (!emailPattern.test(normalizedEmail)) {
      nextErrors.email = 'Saisis une adresse e-mail valide.';
    }
    if (password.length < 8) {
      nextErrors.password = passwordLengthMessage;
    }
    if (confirmation.length === 0) {
      nextErrors.confirmation = 'Confirme ton mot de passe.';
    } else if (confirmation !== password) {
      nextErrors.confirmation = 'Les mots de passe ne correspondent pas.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const wasRegistered = await register(trimmedName, normalizedEmail, password);
    if (!wasRegistered) {
      const message = useAuthStore.getState().error;
      if (message === emailUsedMessage) {
        setErrors({ email: message });
      } else if (message === passwordLengthMessage) {
        setErrors({ password: message });
      } else {
        setErrors({ form: message ?? 'Une erreur est survenue. Réessaie.' });
      }
    }
  };

  return (
    <AppLayout title="Créer un compte" showHeader={false}>
      <AuthIntro title="Créer un compte" subtitle="Un espace personnel pour tes recettes préférées." />
      <View style={{ gap: 16 }}>
        <FieldGroup
          label="Nom"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoComplete="name"
          error={errors.name}
        />
        <FieldGroup
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <FieldGroup
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          error={errors.password}
        />
        <FieldGroup
          label="Confirmer le mot de passe"
          value={confirmation}
          onChangeText={setConfirmation}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          error={errors.confirmation}
        />
        {errors.form ? (
          <AppText accessibilityRole="alert" style={{ color: '#C62828' }}>
            {errors.form}
          </AppText>
        ) : null}
        <AppButton
          title={status === 'loading' ? 'Création du compte…' : 'Créer mon compte'}
          onPress={handleRegister}
          disabled={status === 'loading'}
        />
        <AppButton
          title="J’ai déjà un compte : me connecter"
          onPress={() => navigation.navigate('Login')}
          variant="secondary"
        />
      </View>
    </AppLayout>
  );
}
