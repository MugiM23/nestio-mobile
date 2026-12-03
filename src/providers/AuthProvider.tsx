import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { STORAGE_KEYS } from '@/config/storage-keys';
import { setUnauthorizedHandler, tokenStorage } from '@/services/api';
import {
  authService,
  type ActivateRequest,
  type LoginRequest,
  type LoginResponse,
  type User,
} from '@/services/auth';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  /** Mobile number + PIN. */
  signIn: (payload: LoginRequest) => Promise<void>;
  /** First sign-in: admin's passcode + the PIN the member just chose. */
  activate: (payload: ActivateRequest) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);

  const clearSession = useCallback(async () => {
    await Promise.all([
      tokenStorage.clear(),
      AsyncStorage.removeItem(STORAGE_KEYS.user),
    ]);
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Restore session while the splash screen is still visible.
  useEffect(() => {
    (async () => {
      try {
        const [token, rawUser] = await Promise.all([
          tokenStorage.load(),
          AsyncStorage.getItem(STORAGE_KEYS.user),
        ]);
        const saved = rawUser ? (JSON.parse(rawUser) as Partial<User>) : null;
        // Sessions saved before mobile auth (no role/mobile) are discarded.
        if (token && saved?.id && saved.mobile && saved.role) {
          setUser(saved as User);
          setStatus('signedIn');
        } else {
          setStatus('signedOut');
        }
      } catch {
        await clearSession();
      }
    })();
  }, [clearSession]);

  // Any 401 from the API drops the user back to the Auth stack.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const startSession = useCallback(
    async ({ accessToken, user: nextUser }: LoginResponse) => {
      await Promise.all([
        tokenStorage.set(accessToken),
        AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser)),
      ]);
      setUser(nextUser);
      setStatus('signedIn');
    },
    [],
  );

  const signIn = useCallback(
    async (payload: LoginRequest) =>
      startSession(await authService.login(payload)),
    [startSession],
  );

  const activate = useCallback(
    async (payload: ActivateRequest) =>
      startSession(await authService.activate(payload)),
    [startSession],
  );

  const signOut = useCallback(async () => {
    await authService.logout();
    await clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ status, user, signIn, activate, signOut }),
    [status, user, signIn, activate, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
