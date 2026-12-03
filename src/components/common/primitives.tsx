/**
 * Small building blocks from the Nestio design: card surface, pills, icon
 * circles, avatars, section headers and progress bars.
 */
import { cva, type VariantProps } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react-native';
import FastImage from '@d11/react-native-fast-image';
import React from 'react';
import { Pressable, View, type ViewProps } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';

/* ── Panel: the design's "dark-card" surface ─────────────────────────── */

const panelVariants = cva('rounded-xl border', {
  variants: {
    tone: {
      default: 'bg-card border-primary/15',
      /** Tinted green surface (active passcode, highlighted stat). */
      accent: 'bg-accent border-border',
      /** Highlighted with a primary border. */
      primary: 'bg-accent border-primary',
      /** Needs attention (e.g. departed member). */
      warning: 'bg-card border-warning',
      /** Recessed surface inside a panel (breakdown tables). */
      inset: 'bg-background border-transparent rounded-lg',
    },
    padding: { none: '', sm: 'p-3', md: 'p-4' },
  },
  defaultVariants: { tone: 'default', padding: 'md' },
});

export function Panel({
  className,
  tone,
  padding,
  ...props
}: ViewProps & VariantProps<typeof panelVariants>) {
  return (
    <View
      className={cn(panelVariants({ tone, padding }), className)}
      {...props}
    />
  );
}

/* ── Pill: small status tag ───────────────────────────────────────────── */

const pillVariants = cva(
  'self-start flex-row items-center gap-1 rounded-full px-2 py-1',
  {
    variants: {
      tone: {
        chip: 'bg-chip',
        warning: 'bg-secondary',
        danger: 'bg-destructive',
        'danger-soft': 'bg-destructive-soft',
        neutral: 'bg-secondary',
      },
    },
    defaultVariants: { tone: 'chip' },
  },
);

const pillText = cva('text-caption font-medium', {
  variants: {
    tone: {
      chip: 'text-chip-foreground',
      warning: 'text-warning',
      danger: 'text-destructive-foreground',
      'danger-soft': 'text-destructive-soft-foreground',
      neutral: 'text-subtle',
    },
  },
  defaultVariants: { tone: 'chip' },
});

export type PillTone = NonNullable<VariantProps<typeof pillVariants>['tone']>;

export function Pill({
  tone,
  icon,
  children,
  className,
}: {
  tone?: PillTone;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <View className={cn(pillVariants({ tone }), className)}>
      <TextClassContext.Provider value={pillText({ tone })}>
        {icon ? <Icon as={icon} size={12} /> : null}
        <Text>{children}</Text>
      </TextClassContext.Provider>
    </View>
  );
}

/* ── IconCircle: tinted round icon holder ─────────────────────────────── */

export function IconCircle({
  icon,
  size = 36,
  className,
}: {
  icon: LucideIcon;
  size?: number;
  className?: string;
}) {
  return (
    <View
      className={cn(
        'bg-chip items-center justify-center rounded-full',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Icon
        as={icon}
        size={Math.round(size * 0.5)}
        className="text-chip-foreground"
      />
    </View>
  );
}

/* ── Avatar: photo via FastImage, initials as fallback ───────────────── */

const AVATAR_BG = [
  '#34D399',
  '#F08A2E',
  '#60A5FA',
  '#FACC15',
  '#A78BFA',
  '#F472B6',
];

/**
 * Member avatar. Photos load through FastImage (cached, prioritised); while
 * there's no photo, or if it fails to load, coloured initials are shown.
 */
export function Avatar({
  name,
  uri,
  size = 36,
}: {
  name: string;
  uri?: string;
  size?: number;
}) {
  const [failed, setFailed] = React.useState(false);
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  const initials = name
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const box = { width: size, height: size, borderRadius: size / 2 };

  if (uri && !failed) {
    return (
      <FastImage
        source={{
          uri,
          priority: FastImage.priority.normal,
          cache: FastImage.cacheControl.immutable,
        }}
        style={box}
        resizeMode={FastImage.resizeMode.cover}
        onError={() => setFailed(true)}
        accessibilityLabel={name}
      />
    );
  }
  return (
    <View
      className="items-center justify-center"
      style={[box, { backgroundColor: AVATAR_BG[hash % AVATAR_BG.length] }]}
      accessibilityLabel={name}
    >
      <Text
        className="font-bold text-[#071120]"
        style={{ fontSize: size * 0.38 }}
      >
        {initials}
      </Text>
    </View>
  );
}

/* ── SectionHeader: title + optional link ─────────────────────────────── */

export function SectionHeader({
  title,
  icon,
  action,
  onAction,
}: {
  title: string;
  icon?: LucideIcon;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-2">
        {icon ? <Icon as={icon} size={16} className="text-primary" /> : null}
        <Text role="heading" className="text-title font-semibold">
          {title}
        </Text>
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="link">
          <Text className="text-primary text-caption font-semibold">
            {action}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ── ProgressBar ──────────────────────────────────────────────────────── */

export function ProgressBar({
  value,
  tone = 'primary',
}: {
  /** 0..1 (clamped). */
  value: number;
  tone?: 'primary' | 'warning' | 'destructive';
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View
      className="bg-border h-2 w-full overflow-hidden rounded-full"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
    >
      <View
        className={cn(
          'h-full rounded-full',
          tone === 'primary' && 'bg-primary',
          tone === 'warning' && 'bg-warning',
          tone === 'destructive' && 'bg-destructive',
        )}
        style={{ width: `${pct}%` }}
      />
    </View>
  );
}

/* ── Row: pressable list row with leading icon and trailing slot ─────── */

export function Row({
  leading,
  title,
  subtitle,
  trailing,
  onPress,
  className,
}: {
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
  className?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className={cn(
        'flex-row items-center justify-between gap-3 px-4 py-3 active:opacity-70',
        className,
      )}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <View className="flex-1 flex-row items-center gap-3">
        {leading}
        <View className="flex-1">
          <Text className="text-title font-semibold" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text
              className="text-muted-foreground text-caption"
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {trailing}
    </Pressable>
  );
}

/** Thin divider between rows inside a Panel. */
export const Divider = () => <View className="bg-border h-px w-full" />;
