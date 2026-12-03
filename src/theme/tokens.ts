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
 *  The dark palette mirrors the Nestio design (navy surfaces, emerald primary,
 *  orange call-to-action). The light palette is derived from it.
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
  | 'ring'
  // ── Nestio extras ──
  /** Secondary body text (between foreground and muted-foreground). */
  | 'subtle'
  /** Small tinted pill / icon circle (e.g. "ADMIN" tag). */
  | 'chip'
  | 'chip-foreground'
  /** Orange call-to-action ("Settle now", "Finalise settlement"). */
  | 'cta'
  | 'cta-foreground'
  /** Soft red surface for secondary destructive actions ("Reject", "Revoke"). */
  | 'destructive-soft'
  | 'destructive-soft-foreground'
  | 'success'
  | 'warning';

export type ColorScheme = 'light' | 'dark';
export type Palette = Record<ColorToken, string>;

export const palettes: Record<ColorScheme, Palette> = {
  light: {
    background: '216 38.5% 97.5%', // #F6F8FB
    foreground: '220 48.8% 8.4%', // #0B1220
    card: '0 0% 100%',
    'card-foreground': '220 48.8% 8.4%',
    popover: '0 0% 100%',
    'popover-foreground': '220 48.8% 8.4%',
    primary: '161 93.5% 30.4%', // #059669 emerald-600
    'primary-foreground': '0 0% 100%',
    secondary: '213 36% 95.1%', // #EEF2F7
    'secondary-foreground': '220 48.8% 8.4%',
    muted: '213 36% 95.1%',
    'muted-foreground': '218 12.9% 41%', // #5B6576
    accent: '152 54.8% 93.9%', // #E7F8F0
    'accent-foreground': '163 93.5% 24.3%', // #047857
    destructive: '358 75.1% 59%', // #E5484D
    'destructive-foreground': '0 0% 100%',
    border: '214 31.8% 91.4%', // #E2E8F0
    input: '214 31.8% 91.4%',
    ring: '161 93.5% 30.4%',
    subtle: '217 18.7% 30.4%', // #3F4A5C
    chip: '155 51.4% 92.7%', // #E3F6EE
    'chip-foreground': '163 93.5% 24.3%',
    cta: '27 83.1% 51.4%', // #EA7A1C
    'cta-foreground': '0 0% 100%',
    'destructive-soft': '357 84% 95.1%', // #FDE8E9
    'destructive-soft-foreground': '357 67.4% 42.2%', // #B4232A
    success: '142 76.2% 36.3%', // #16A34A
    warning: '41 96.1% 40.4%', // #CA8A04
  },
  dark: {
    background: '216 64.1% 7.6%', // #071120
    foreground: '218 57.1% 97.3%', // #F4F7FC
    card: '218 52.9% 10%', // #0C1627
    'card-foreground': '0 0% 100%',
    popover: '217 50% 13.3%', // #111E33
    'popover-foreground': '218 57.1% 97.3%',
    primary: '158 64.4% 51.6%', // #34D399 emerald
    'primary-foreground': '216 64.1% 7.6%',
    secondary: '217 50% 13.3%', // #111E33
    'secondary-foreground': '218 57.1% 97.3%',
    muted: '217 50% 13.3%',
    'muted-foreground': '216 15.9% 59.4%', // #8794A8
    accent: '151 47.4% 11.2%', // #0F2A1D green panel
    'accent-foreground': '158 64.4% 51.6%',
    destructive: '358 100% 71%', // #FF6B70
    'destructive-foreground': '216 64.1% 7.6%',
    border: '217 39.4% 19.4%', // #1E2D45
    input: '217 39.4% 19.4%',
    ring: '158 64.4% 51.6%',
    subtle: '219 22% 76.9%', // #B7C0D1
    chip: '153 50% 9.4%', // #0C2419
    'chip-foreground': '158 64.4% 51.6%',
    cta: '28 86.6% 56.1%', // #F08A2E
    'cta-foreground': '216 64.1% 7.6%',
    'destructive-soft': '350 53.2% 15.1%', // #3B1219
    'destructive-soft-foreground': '357 100% 85.3%', // #FFB4B8
    success: '142 70.6% 45.3%', // #22C55E
    warning: '48 95.8% 53.1%', // #FACC15
  },
};

/** Non-colour tokens. */
export const radius = 12; // px — drives rounded-lg / md / sm (xl = radius + 4)

/** Converts a token triplet into a usable colour string, e.g. for icons. */
export const hsl = (triplet: string) => `hsl(${triplet})`;

/** Same as `hsl` but with alpha, e.g. for SVG strokes. */
export const hsla = (triplet: string, alpha: number) =>
  `hsla(${triplet.replace(/ /g, ', ')}, ${alpha})`;
