import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { addMonths, monthLabel } from '@/domain/dates';
import type { MonthKey } from '@/domain/types';
import { cn } from '@/lib/utils';

function Arrow({
  dir,
  enabled,
  onPress,
}: {
  dir: -1 | 1;
  enabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      accessibilityLabel={dir < 0 ? 'Previous month' : 'Next month'}
      className={cn(
        'h-8 w-8 items-center justify-center rounded-full active:bg-accent',
        !enabled && 'opacity-30',
      )}
    >
      <Icon
        as={dir < 0 ? ChevronLeft : ChevronRight}
        size={18}
        className="text-subtle"
      />
    </Pressable>
  );
}

/** "‹  📅 November 2026  ›" selector used on Home and Settlement. */
export function MonthSwitcher({
  month,
  onChange,
  min,
  max,
}: {
  month: MonthKey;
  onChange: (m: MonthKey) => void;
  min?: MonthKey;
  max?: MonthKey;
}) {
  const canPrev = !min || month > min;
  const canNext = !max || month < max;
  return (
    <View className="bg-card border-border flex-row items-center justify-between rounded-full border px-1 py-1">
      <Arrow
        dir={-1}
        enabled={canPrev}
        onPress={() => onChange(addMonths(month, -1))}
      />
      <View className="flex-row items-center gap-2">
        <Icon as={CalendarDays} size={16} className="text-primary" />
        <Text className="text-body font-semibold">{monthLabel(month)}</Text>
      </View>
      <Arrow
        dir={1}
        enabled={canNext}
        onPress={() => onChange(addMonths(month, 1))}
      />
    </View>
  );
}
