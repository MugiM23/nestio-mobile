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
import { authService, type LoginRequest, type User } from '@/services/auth';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  signIn: (payload: LoginRequest) => Promise<void>;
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
        if (token && rawUser) {
          setUser(JSON.parse(rawUser) as User);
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

  const signIn = useCallback(async (payload: LoginRequest) => {
    const { accessToken, user: nextUser } = await authService.login(payload);
    await Promise.all([
      tokenStorage.set(accessToken),
      AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser)),
    ]);
    setUser(nextUser);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    await clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ status, user, signIn, signOut }),
    [status, user, signIn, signOut],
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
