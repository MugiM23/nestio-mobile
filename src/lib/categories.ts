import {
  Brush,
  Building2,
  Package,
  Popcorn,
  ShoppingBasket,
  Wifi,
  type LucideIcon,
} from 'lucide-react-native';
import type { ExpenseCategory } from '@/domain/types';
import type { Palette } from '@/theme';

export { CATEGORY_LABEL } from '@/domain/settlement';

export const CATEGORY_ICON: Record<ExpenseCategory, LucideIcon> = {
  rent: Building2,
  maid: Brush,
  groceries: ShoppingBasket,
  utilities: Wifi,
  lifestyle: Popcorn,
  others: Package,
};

export const CATEGORIES: ExpenseCategory[] = [
  'groceries',
  'utilities',
  'lifestyle',
  'others',
  'rent',
  'maid',
];

/** Chart colour per category, taken from the active theme. */
export const categoryColor = (c: ExpenseCategory, colors: Palette): string =>
  ({
    groceries: colors.primary,
    utilities: colors.cta,
    lifestyle: colors.warning,
    others: colors['muted-foreground'],
    rent: '#60A5FA',
    maid: '#A78BFA',
  }[c]);
