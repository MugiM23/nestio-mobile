import { Sparkles } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { shortDate } from '@/domain/dates';
import type { Insight } from '@/domain/insights';
import { formatINR } from '@/domain/money';
import type { Expense } from '@/domain/types';
import { CATEGORY_ICON } from '@/lib/categories';
import { cn } from '@/lib/utils';
import { IconCircle, Panel, Pill, Row } from './primitives';

/** "Receive ₹3,348.60" (green) / "Pay ₹1,592.40" (red) / "Settled". */
export function BalancePill({ balancePaise }: { balancePaise: number }) {
  if (balancePaise === 0) {
    return <Pill tone="neutral">Settled</Pill>;
  }
  return balancePaise > 0 ? (
    <Pill tone="chip">Receive {formatINR(balancePaise)}</Pill>
  ) : (
    <Pill tone="danger-soft">Pay {formatINR(-balancePaise)}</Pill>
  );
}

/** Inline text version for headings: coloured "Receive ₹x" / "Pay ₹x". */
export function BalanceText({
  balancePaise,
  className,
}: {
  balancePaise: number;
  className?: string;
}) {
  return (
    <Text
      className={cn(
        'font-semibold',
        balancePaise >= 0 ? 'text-primary' : 'text-destructive',
        className,
      )}
    >
      {balancePaise === 0
        ? 'Settled'
        : balancePaise > 0
        ? `Receive ${formatINR(balancePaise)}`
        : `Pay ${formatINR(-balancePaise)}`}
    </Text>
  );
}

export function ExpenseRow({
  expense,
  payerName,
  onLongPress,
}: {
  expense: Expense;
  payerName: string;
  onLongPress?: () => void;
}) {
  return (
    <Row
      onPress={onLongPress}
      leading={<IconCircle icon={CATEGORY_ICON[expense.category]} size={36} />}
      title={expense.title}
      subtitle={`${payerName} • ${shortDate(expense.date)}`}
      trailing={
        <Text className="text-title font-semibold">
          {formatINR(expense.amountPaise)}
        </Text>
      }
    />
  );
}

export function InsightCard({ insight }: { insight: Insight }) {
  return (
    <Panel tone="accent" className="gap-2">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 flex-row items-center gap-2">
          <Icon as={Sparkles} size={14} className="text-primary" />
          <Text className="text-title flex-1 font-semibold">
            {insight.title}
          </Text>
        </View>
        {insight.tag ? (
          <Pill tone={insight.tone === 'warning' ? 'warning' : 'chip'}>
            {insight.tag}
          </Pill>
        ) : null}
      </View>
      <Text className="text-subtle text-caption">{insight.body}</Text>
    </Panel>
  );
}

/** Label / value pair used inside overview cards. */
export function Stat({
  label,
  value,
  valueClassName,
  hint,
}: {
  label: string;
  value: string;
  valueClassName?: string;
  hint?: string;
}) {
  return (
    <View className="gap-0.5">
      <Text className="text-muted-foreground text-caption">{label}</Text>
      <Text className={cn('text-title font-semibold', valueClassName)}>
        {value}
      </Text>
      {hint ? <Text className="text-subtle text-caption">{hint}</Text> : null}
    </View>
  );
}
