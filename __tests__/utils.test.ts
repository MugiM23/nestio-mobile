import { cn } from '../src/lib/utils';

test('cn merges and de-duplicates tailwind classes', () => {
  expect(cn('px-2 text-sm', false && 'hidden', 'px-4')).toBe('text-sm px-4');
});
