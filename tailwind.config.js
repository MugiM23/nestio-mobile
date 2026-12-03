/**
 * Tailwind / NativeWind config.
 *
 * Colours reference CSS variables (e.g. `--primary`). Their actual values are
 * defined ONCE in `src/theme/tokens.ts` and injected at runtime by the
 * ThemeProvider. To re-brand the app, edit tokens.ts — not this file.
 */
const colorVar = name => `hsl(var(--${name}))`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        border: colorVar('border'),
        input: colorVar('input'),
        ring: colorVar('ring'),
        background: colorVar('background'),
        foreground: colorVar('foreground'),
        primary: {
          DEFAULT: colorVar('primary'),
          foreground: colorVar('primary-foreground'),
        },
        secondary: {
          DEFAULT: colorVar('secondary'),
          foreground: colorVar('secondary-foreground'),
        },
        destructive: {
          DEFAULT: colorVar('destructive'),
          foreground: colorVar('destructive-foreground'),
        },
        muted: {
          DEFAULT: colorVar('muted'),
          foreground: colorVar('muted-foreground'),
        },
        accent: {
          DEFAULT: colorVar('accent'),
          foreground: colorVar('accent-foreground'),
        },
        popover: {
          DEFAULT: colorVar('popover'),
          foreground: colorVar('popover-foreground'),
        },
        card: {
          DEFAULT: colorVar('card'),
          foreground: colorVar('card-foreground'),
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
