/**
 * Tailwind / NativeWind config.
 *
 * Colours reference CSS variables (e.g. `--primary`). Their actual values are
 * defined ONCE in `src/theme/tokens.ts` and injected at runtime by the
 * ThemeProvider. To re-brand the app, edit tokens.ts — not this file.
 */
// `<alpha-value>` enables opacity modifiers such as `border-primary/15`.
const colorVar = name => `hsl(var(--${name}) / <alpha-value>)`;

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
        subtle: colorVar('subtle'),
        chip: {
          DEFAULT: colorVar('chip'),
          foreground: colorVar('chip-foreground'),
        },
        cta: {
          DEFAULT: colorVar('cta'),
          foreground: colorVar('cta-foreground'),
        },
        'destructive-soft': {
          DEFAULT: colorVar('destructive-soft'),
          foreground: colorVar('destructive-soft-foreground'),
        },
        success: colorVar('success'),
        warning: colorVar('warning'),
      },
      // Type scale from the Nestio design system.
      fontSize: {
        display: ['28px', { lineHeight: '34px', letterSpacing: '-0.5px' }],
        headline: ['24px', { lineHeight: '30px', letterSpacing: '-0.4px' }],
        'headline-sm': ['20px', { lineHeight: '26px', letterSpacing: '-0.25px' }],
        'title-lg': ['17px', { lineHeight: '24px', letterSpacing: '-0.15px' }],
        title: ['15px', { lineHeight: '20px' }],
        body: ['14px', { lineHeight: '20px' }],
        caption: ['12px', { lineHeight: '16px', letterSpacing: '0.1px' }],
      },
      borderRadius: {
        xl: 'calc(var(--radius) + 4px)',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
