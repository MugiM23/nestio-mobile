import { vars } from 'nativewind';
import { palettes, radius, type ColorScheme } from './tokens';

/**
 * Pre-computed NativeWind style objects that declare the CSS variables for
 * each colour scheme. Applied to the root <View /> by ThemeProvider.
 */
const build = (scheme: ColorScheme) =>
  vars({
    ...Object.fromEntries(
      Object.entries(palettes[scheme]).map(([k, v]) => [`--${k}`, v]),
    ),
    '--radius': `${radius}px`,
  });

export const themeVars: Record<ColorScheme, ReturnType<typeof vars>> = {
  light: build('light'),
  dark: build('dark'),
};
