import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge doesn't know our custom type scale (tailwind.config.js →
 * fontSize), so by default it reads `text-title` as a text *colour* and drops
 * the real colour class (e.g. `text-foreground`), leaving text black on the
 * dark theme. Registering the sizes keeps colour and size independent.
 * Keep this list in sync with `theme.extend.fontSize`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display',
            'headline',
            'headline-sm',
            'title-lg',
            'title',
            'body',
            'caption',
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
