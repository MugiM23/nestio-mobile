import {
  DarkTheme,
  DefaultTheme,
  type Theme,
} from '@react-navigation/native';
import { hsl, palettes, type ColorScheme } from './tokens';

/** React Navigation themes derived from the same tokens as Tailwind. */
const build = (scheme: ColorScheme): Theme => {
  const p = palettes[scheme];
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    dark: scheme === 'dark',
    colors: {
      ...base.colors,
      primary: hsl(p.primary),
      background: hsl(p.background),
      card: hsl(p.card),
      text: hsl(p.foreground),
      border: hsl(p.border),
      notification: hsl(p.destructive),
    },
  };
};

export const NAV_THEME: Record<ColorScheme, Theme> = {
  light: build('light'),
  dark: build('dark'),
};
