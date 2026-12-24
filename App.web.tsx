import { useState } from 'react';

import './src/web.css';

interface BrowserUser {
  id: string;
  name: string;
  email: string;
}

interface BrowserAccount {
  user: BrowserUser;
  salt: string;
  hash: string;
}

type AuthPage = 'login' | 'register';
type RegisterField = 'name' | 'email' | 'password' | 'confirmation';

const accountsKey = 'cooknote-web-accounts';
const sessionKey = 'cooknote-web-session';
const themeKey = 'cooknote-web-theme';
const tabNames = ['Découvrir', 'Mes recettes', 'Courses', 'Carnet'] as const;
const tabMessages: Record<(typeof tabNames)[number], string> = {
  Découvrir: 'Les recettes à découvrir apparaîtront ici.',
  'Mes recettes': 'Tes recettes enregistrées apparaîtront ici.',
  Courses: 'Ta liste de courses apparaîtra ici.',
  Carnet: 'Les notes de tes essais en cuisine apparaîtront ici.',
};
const tabSymbols: Record<(typeof tabNames)[number], string> = {
  Découvrir: '⌕',
  'Mes recettes': '♡',
  Courses: '☷',
  Carnet: '✎',
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBrowserUser(value: unknown): value is BrowserUser {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string'
  );
}

function isBrowserAccount(value: unknown): value is BrowserAccount {
  return (
    isObject(value) &&
    isBrowserUser(value.user) &&
    typeof value.salt === 'string' &&
    typeof value.hash === 'string'
  );
}

function readAccounts(): BrowserAccount[] {
  const savedAccounts = localStorage.getItem(accountsKey);
  if (savedAccounts === null) {
    return [];
  }

  try {
    const parsedAccounts: unknown = JSON.parse(savedAccounts);
    return Array.isArray(parsedAccounts)
      ? parsedAccounts.filter(isBrowserAccount)
      : [];
  } catch {
    return [];
  }
}

function readSession(): BrowserUser | null {
  const savedUser = localStorage.getItem(sessionKey);
  if (savedUser === null) {
    return null;
  }

  try {
    const parsedUser: unknown = JSON.parse(savedUser);
    return isBrowserUser(parsedUser) ? parsedUser : null;
  } catch {
    return null;
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0 || !/^[\da-f]*$/i.test(hex)) {
    return new Uint8Array();
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 600_000, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return new Uint8Array(derivedBits);
}

function hashesMatch(actual: Uint8Array, expected: Uint8Array): boolean {
  if (actual.length !== expected.length) {
    return false;
  }

  let difference = 0;
  for (const [index, byte] of actual.entries()) {
    difference |= byte ^ (expected.at(index) ?? 0);
  }
  return difference === 0;
}

export default function WebApp() {
  const [page, setPage] = useState<AuthPage>('login');
  const [user, setUser] = useState<BrowserUser | null>(readSession);
  const [isDark, setDark] = useState(() => localStorage.getItem(themeKey) === 'dark');
  const [activeTab, setActiveTab] = useState<(typeof tabNames)[number]>('Découvrir');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<RegisterField, string>>>({});
  const [formError, setFormError] = useState('');
  const [isLoading, setLoading] = useState(false);

  const changeTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    localStorage.setItem(themeKey, nextTheme);
    setDark(!isDark);
  };

  const submit = async () => {
    setErrors({});
    setFormError('');

    if (page === 'register') {
      const nextErrors: Partial<Record<RegisterField, string>> = {};
      const normalizedEmail = email.trim().toLowerCase();
      if (name.trim().length === 0) {
        nextErrors.name = 'Saisis ton nom.';
      }
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
        nextErrors.email = 'Saisis une adresse e-mail valide.';
      }
      if (password.length < 8) {
        nextErrors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
      }
      if (confirmation.length === 0 || confirmation !== password) {
        nextErrors.confirmation = 'Confirme le mot de passe à l’identique.';
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      setLoading(true);
      try {
        const accounts = readAccounts();
        if (accounts.some((account) => account.user.email === normalizedEmail)) {
          setErrors({ email: 'Cette adresse e-mail est déjà utilisée.' });
          return;
        }

        const salt = crypto.getRandomValues(new Uint8Array(16));
        const hash = await hashPassword(password, salt);
        const newUser: BrowserUser = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email: normalizedEmail,
        };
        const newAccount: BrowserAccount = {
          user: newUser,
          salt: bytesToHex(salt),
          hash: bytesToHex(hash),
        };
        localStorage.setItem(accountsKey, JSON.stringify([...accounts, newAccount]));
        localStorage.setItem(sessionKey, JSON.stringify(newUser));
        setUser(newUser);
      } catch {
        setFormError('Une erreur est survenue. Réessaie.');
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const account = readAccounts().find((item) => item.user.email === normalizedEmail);
      if (account === undefined) {
        setFormError('Identifiants incorrects');
        return;
      }

      const actualHash = await hashPassword(password, hexToBytes(account.salt));
      if (!hashesMatch(actualHash, hexToBytes(account.hash))) {
        setFormError('Identifiants incorrects');
        return;
      }

      localStorage.setItem(sessionKey, JSON.stringify(account.user));
      setUser(account.user);
    } catch {
      setFormError('Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(sessionKey);
    setUser(null);
    setPage('login');
  };

  return (
    <main className={`web-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
      <header className="web-header">
        <a className="wordmark" href="#home" onClick={() => setPage('login')}>
          <span className="wordmark-mark">C</span>
          <span>CookNote</span>
        </a>
        <div className="header-actions">
          <span className="local-badge"><span />100 % local</span>
          <button className="theme-button" onClick={changeTheme} type="button">
            {isDark ? '☀ Clair' : '☾ Sombre'}
          </button>
          {user ? (
            <button className="profile-button" onClick={logout} type="button">
              <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
              <span>Déconnexion</span>
            </button>
          ) : null}
        </div>
      </header>

      {user === null ? (
        <section className="auth-shell">
          <div className="intro-copy">
            <div className="eyebrow"><span /> TON CARNET DE CUISINE</div>
            <h1>Les bonnes recettes<br /><em>se partagent.</em></h1>
            <p>Garde tes recettes préférées, prépare tes courses et note chaque découverte.</p>
            <div className="intro-note"><span className="note-icon">✳</span><span>Tout reste enregistré sur cet appareil.</span></div>
          </div>

          <div className="auth-card">
            <div className="card-topline">
              <span className="card-kicker">{page === 'login' ? 'HEUREUX DE TE REVOIR' : 'ON COMMENCE ?'}</span>
              <span className="card-spark">✳</span>
            </div>
            <h2>{page === 'login' ? 'Connexion' : 'Créer un compte'}</h2>
            <p className="card-subtitle">{page === 'login' ? 'Entre dans ta cuisine.' : 'Crée ton espace de recettes.'}</p>
            <form
              className="auth-form"
              onSubmit={(event) => {
                event.preventDefault();
                void submit();
              }}>
              {page === 'register' ? (
                <label className="field">
                  <span>Ton nom</span>
                  <input autoComplete="name" onChange={(event) => setName(event.target.value)} placeholder="Ex. Camille Martin" value={name} />
                  {errors.name ? <small>{errors.name}</small> : null}
                </label>
              ) : null}
              <label className="field">
                <span>Adresse e-mail</span>
                <input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="toi@exemple.fr" type="email" value={email} />
                {errors.email ? <small>{errors.email}</small> : null}
              </label>
              <label className="field">
                <span>Mot de passe</span>
                <input
                  autoComplete={page === 'register' ? 'new-password' : 'current-password'}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="8 caractères minimum"
                  type={passwordVisible ? 'text' : 'password'}
                  value={password}
                />
                {errors.password ? <small>{errors.password}</small> : null}
              </label>
              {page === 'register' ? (
                <label className="field">
                  <span>Confirmation du mot de passe</span>
                  <input autoComplete="new-password" onChange={(event) => setConfirmation(event.target.value)} placeholder="Retape ton mot de passe" type="password" value={confirmation} />
                  {errors.confirmation ? <small>{errors.confirmation}</small> : null}
                </label>
              ) : (
                <button className="show-password" onClick={() => setPasswordVisible(!passwordVisible)} type="button">
                  {passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                </button>
              )}
              {formError ? <p className="form-error" role="alert">{formError}</p> : null}
              <button className="submit-button" disabled={isLoading} type="submit">
                {isLoading ? 'Un instant…' : page === 'login' ? 'Se connecter' : 'Créer mon compte'}
                <span>→</span>
              </button>
            </form>
            <div className="card-footer">
              <span>{page === 'login' ? 'Pas encore de compte ?' : 'Tu as déjà un compte ?'}</span>
              <button
                onClick={() => {
                  setPage(page === 'login' ? 'register' : 'login');
                  setErrors({});
                  setFormError('');
                }}
                type="button">
                {page === 'login' ? 'Créer un compte' : 'Se connecter'}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="dashboard">
          <div className="welcome-row">
            <div>
              <div className="eyebrow"><span /> TON ESPACE PERSONNEL</div>
              <h1>Bonjour {user.name.split(' ')[0]} <em>!</em></h1>
              <p>Qu’est-ce qu’on cuisine aujourd’hui ?</p>
            </div>
            <div className="welcome-art" aria-hidden="true"><span>✳</span><i>bon<br />appétit</i></div>
          </div>
          <nav className="web-tabs" aria-label="Navigation principale">
            {tabNames.map((tab) => (
              <button
                aria-current={activeTab === tab ? 'page' : undefined}
                className={activeTab === tab ? 'active' : ''}
                key={tab}
                onClick={() => setActiveTab(tab)}
                type="button">
                <span className="tab-symbol">{tabSymbols[tab]}</span>
                {tab}
              </button>
            ))}
          </nav>
          <div className="placeholder-panel">
            <div className="placeholder-icon">✳</div>
            <h2>{activeTab}</h2>
            <p>{tabMessages[activeTab]}</p>
          </div>
        </section>
      )}
      <footer className="web-footer">COOKNOTE <span>·</span> CUISINER, GARDER, RECOMMENCER</footer>
    </main>
  );
}

