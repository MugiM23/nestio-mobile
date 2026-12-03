import { cn } from '../src/lib/utils';

test('cn merges and de-duplicates tailwind classes', () => {
  expect(cn('px-2 text-sm', false && 'hidden', 'px-4')).toBe('text-sm px-4');
});

test('cn keeps colour classes alongside the custom type scale', () => {
  // Regression: `text-title` was treated as a colour, wiping `text-foreground`.
  expect(cn('text-foreground text-base', 'text-title-lg font-semibold')).toBe(
    'text-foreground text-title-lg font-semibold',
  );
  expect(cn('text-primary', 'text-caption')).toBe('text-primary text-caption');
  expect(cn('text-primary', 'text-destructive')).toBe('text-destructive');
});
