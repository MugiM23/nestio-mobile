/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  NESTIO GLOBAL THEME — single source of truth
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every colour used by Tailwind classes (`bg-primary`, `text-muted-foreground`,
 *  …), React Native Reusables components and React Navigation (headers, cards)
 *  comes from this file.
 *
 *  Values are HSL triplets WITHOUT the `hsl()` wrapper ("H S% L%") because
 *  tailwind.config.js wraps them: `hsl(var(--primary))`.
 *
 *  To re-brand: change the values below. Nothing else needs editing.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type ColorToken =
  | 'background'
  | 'foreground'
  | 'card'
  | 'card-foreground'
  | 'popover'
  | 'popover-foreground'
  | 'primary'
  | 'primary-foreground'
  | 'secondary'
  | 'secondary-foreground'
  | 'muted'
  | 'muted-foreground'
  | 'accent'
  | 'accent-foreground'
  | 'destructive'
  | 'destructive-foreground'
  | 'border'
  | 'input'
  | 'ring';

export type ColorScheme = 'light' | 'dark';
export type Palette = Record<ColorToken, string>;

export const palettes: Record<ColorScheme, Palette> = {
  light: {
    background: '0 0% 100%',
    foreground: '240 10% 3.9%',
    card: '0 0% 100%',
    'card-foreground': '240 10% 3.9%',
    popover: '0 0% 100%',
    'popover-foreground': '240 10% 3.9%',
    primary: '243 75% 59%', // Nestio indigo
    'primary-foreground': '0 0% 100%',
    secondary: '240 4.8% 95.9%',
    'secondary-foreground': '240 5.9% 10%',
    muted: '240 4.8% 95.9%',
    'muted-foreground': '240 3.8% 46.1%',
    accent: '240 4.8% 95.9%',
    'accent-foreground': '240 5.9% 10%',
    destructive: '0 84.2% 60.2%',
    'destructive-foreground': '0 0% 98%',
    border: '240 5.9% 90%',
    input: '240 5.9% 90%',
    ring: '243 75% 59%',
  },
  dark: {
    background: '240 10% 3.9%',
    foreground: '0 0% 98%',
    card: '240 10% 3.9%',
    'card-foreground': '0 0% 98%',
    popover: '240 10% 3.9%',
    'popover-foreground': '0 0% 98%',
    primary: '239 84% 67%',
    'primary-foreground': '0 0% 100%',
    secondary: '240 3.7% 15.9%',
    'secondary-foreground': '0 0% 98%',
    muted: '240 3.7% 15.9%',
    'muted-foreground': '240 5% 64.9%',
    accent: '240 3.7% 15.9%',
    'accent-foreground': '0 0% 98%',
    destructive: '0 62.8% 30.6%',
    'destructive-foreground': '0 0% 98%',
    border: '240 3.7% 15.9%',
    input: '240 3.7% 15.9%',
    ring: '239 84% 67%',
  },
};

/** Non-colour tokens. */
export const radius = 10; // px — drives rounded-lg / md / sm

/** Converts a token triplet into a usable colour string, e.g. for icons. */
export const hsl = (triplet: string) => `hsl(${triplet})`;
