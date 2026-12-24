import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createMmkvJsonStorage } from './storage';
import { createLocalId } from '@/utils/createLocalId';
import { createPasswordHash, verifyPassword } from '@/utils/passwordHash';
import type { User } from '@/types';

export type AuthStatus = 'idle' | 'loading' | 'success' | 'error';

interface StoredAccount {
  user: User;
  passwordSalt: string;
  passwordHash: string;
}

export interface AuthState {
  user: User | null;
  accounts: StoredAccount[];
  status: AuthStatus;
  error: string | null;
}

export interface AuthActions {
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;
type PersistedAuthState = Pick<AuthState, 'user' | 'accounts'>;

function createId(): string {
  return createLocalId();
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function createUser(name: string, email: string): User {
  return {
    id: createId(),
    name: name.trim(),
    email: normalizeEmail(email),
    createdAt: new Date().toISOString(),
  };
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      accounts: [],
      status: 'idle',
      error: null,

      register: async (name, email, password) => {
        set({ status: 'loading', error: null });

        const normalizedEmail = normalizeEmail(email);
        if (get().accounts.some((account) => account.user.email === normalizedEmail)) {
          set({ status: 'error', error: 'Cette adresse e-mail est déjà utilisée.' });
          return false;
        }

        if (name.trim().length === 0 || normalizedEmail.length === 0) {
          set({ status: 'error', error: 'Vérifie les informations saisies.' });
          return false;
        }

        if (password.length < 8) {
          set({
            status: 'error',
            error: 'Le mot de passe doit contenir au moins 8 caractères.',
          });
          return false;
        }

        try {
          const passwordCredentials = await createPasswordHash(password);
          const user = createUser(name, normalizedEmail);
          const account: StoredAccount = {
            user,
            passwordSalt: passwordCredentials.salt,
            passwordHash: passwordCredentials.hash,
          };

          set((state) => ({
            accounts: [...state.accounts, account],
            user,
            status: 'success',
            error: null,
          }));
          return true;
        } catch {
          set({ status: 'error', error: 'Une erreur est survenue. Réessaie.' });
          return false;
        }
      },

      login: async (email, password) => {
        set({ status: 'loading', error: null });

        try {
          const normalizedEmail = normalizeEmail(email);
          const account = get().accounts.find(
            (item) => item.user.email === normalizedEmail,
          );

          if (
            account === undefined ||
            !(await verifyPassword(
              password,
              account.passwordSalt,
              account.passwordHash,
            ))
          ) {
            set({ status: 'error', error: 'Identifiants incorrects' });
            return false;
          }

          set({ user: account.user, status: 'success', error: null });
          return true;
        } catch {
          set({ status: 'error', error: 'Identifiants incorrects' });
          return false;
        }
      },

      logout: async () => {
        set({ user: null, status: 'success', error: null });
      },
    }),
    {
      name: 'cooknote-auth',
      storage: createMmkvJsonStorage<PersistedAuthState>(),
      partialize: (state): PersistedAuthState => ({
        user: state.user,
        accounts: state.accounts,
      }),
    },
  ),
);
