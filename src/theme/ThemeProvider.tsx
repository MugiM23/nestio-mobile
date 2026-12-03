import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme as useNativewindColorScheme } from 'nativewind';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { STORAGE_KEYS } from '@/config/storage-keys';
import { hsl, palettes, type ColorScheme, type Palette } from './tokens';
import { themeVars } from './vars';

export type ThemePreference = ColorScheme | 'system';

type ThemeContextValue = {
  /** The scheme actually rendered right now. */
  colorScheme: ColorScheme;
  /** What the user picked (may be "system"). */
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
  toggle: () => void;
  /** Resolved colour strings (`hsl(...)`) for places that can't use classes. */
  colors: Palette;
  /** True once the saved preference has been read from storage. */
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { colorScheme, setColorScheme } = useNativewindColorScheme();
  const [preference, setPref] = useState<ThemePreference>('system');
  const [ready, setReady] = useState(false);

  // Restore the saved preference once on launch.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.themePreference)
      .then(saved => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setPref(saved);
          setColorScheme(saved);
        }
      })
      .finally(() => setReady(true));
  }, [setColorScheme]);

  const setPreference = useCallback(
    (pref: ThemePreference) => {
      setPref(pref);
      setColorScheme(pref);
      AsyncStorage.setItem(STORAGE_KEYS.themePreference, pref).catch(() => {});
    },
    [setColorScheme],
  );

  const resolved: ColorScheme = colorScheme === 'dark' ? 'dark' : 'light';

  const toggle = useCallback(
    () => setPreference(resolved === 'dark' ? 'light' : 'dark'),
    [resolved, setPreference],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      colorScheme: resolved,
      preference,
      setPreference,
      toggle,
      ready,
      colors: Object.fromEntries(
        Object.entries(palettes[resolved]).map(([k, v]) => [k, hsl(v)]),
      ) as Palette,
    }),
    [resolved, preference, setPreference, toggle, ready],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar
        barStyle={resolved === 'dark' ? 'light-content' : 'dark-content'}
      />
      <View style={[styles.root, themeVars[resolved]]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside <ThemeProvider>');
  }
  return ctx;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
