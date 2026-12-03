import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Pressable } from 'react-native';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  cn(
    'group shrink-0 flex-row items-center justify-center gap-2 rounded-full',
    Platform.select({
      web: 'focus-visible:border-ring focus-visible:ring-ring/50 whitespace-nowrap outline-none transition-all focus-visible:ring-[3px] disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
    }),
  ),
  {
    variants: {
      variant: {
        default: 'bg-primary active:opacity-90 shadow-sm shadow-black/5',
        destructive:
          'bg-destructive active:opacity-90 shadow-sm shadow-black/5',
        /** Soft red — secondary destructive actions (Reject, Revoke). */
        'destructive-soft': 'bg-destructive-soft active:opacity-80',
        /** Orange call-to-action (Settle now, Finalise settlement). */
        cta: 'bg-cta active:opacity-90 shadow-sm shadow-black/10',
        /** Primary-coloured outline (Regenerate). */
        'outline-primary':
          'border-primary border bg-transparent active:bg-accent',
        outline:
          'border-border bg-background active:bg-accent border shadow-sm shadow-black/5',
        secondary: 'bg-secondary active:opacity-80 shadow-sm shadow-black/5',
        ghost: 'active:bg-accent',
        link: '',
      },
      size: {
        default: 'h-12 px-5 py-2',
        sm: 'h-10 gap-1.5 px-4',
        xs: 'h-8 gap-1 px-3',
        lg: 'h-14 px-6',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

const buttonTextVariants = cva('text-foreground font-semibold', {
  variants: {
    variant: {
      default: 'text-primary-foreground',
      destructive: 'text-destructive-foreground',
      'destructive-soft': 'text-destructive-soft-foreground',
      cta: 'text-cta-foreground',
      'outline-primary': 'text-primary',
      outline: 'group-active:text-accent-foreground',
      secondary: 'text-secondary-foreground',
      ghost: 'group-active:text-accent-foreground',
      link: 'text-primary group-active:underline',
    },
    size: {
      default: 'text-body',
      sm: 'text-caption font-semibold',
      xs: 'text-caption font-semibold',
      lg: 'text-title',
      icon: '',
    },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

type ButtonProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof buttonVariants>;

function Button({ className, variant, size, disabled, ...props }: ButtonProps) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <Pressable
        className={cn(
          disabled && 'opacity-50',
          buttonVariants({ variant, size }),
          className,
        )}
        role="button"
        disabled={disabled}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
