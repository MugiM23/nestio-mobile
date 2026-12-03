import { Sparkles } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { InsightCard } from '@/components/common/finance';
import { MonthSwitcher } from '@/components/common/MonthSwitcher';
import {
  Panel,
  ProgressBar,
  SectionHeader,
} from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Text } from '@/components/ui/text';
import { useDb, useExpenseMonths } from '@/data/hooks';
import { monthOf, todayISO } from '@/domain/dates';
import { buildInsights, projectMonthEnd } from '@/domain/insights';
import { formatINR, formatPercent } from '@/domain/money';
import { CATEGORY_LABEL, categoryBreakdown } from '@/domain/settlement';
import { categoryColor } from '@/lib/categories';
import type { TabScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

export function InsightsScreen(_props: TabScreenProps<'Insights'>) {
  const db = useDb();
  const { colors } = useTheme();
  const months = useExpenseMonths();
  const current = monthOf(todayISO());
  const [month, setMonth] = useState(months[0] ?? current);

  const monthExpenses = useMemo(
    () => db.expenses.filter(e => monthOf(e.date) === month),
    [db.expenses, month],
  );
  const total = monthExpenses.reduce((s, e) => s + e.amountPaise, 0);
  const breakdown = useMemo(
    () => categoryBreakdown(monthExpenses),
    [monthExpenses],
  );
  const insights = useMemo(
    () => buildInsights(month, db.expenses, db.members, db.budgetPaise),
    [month, db.expenses, db.members, db.budgetPaise],
  );
  const projected = projectMonthEnd(month, total);

  return (
    <ScreenLayout
      header={
        <ScreenHeader
          title="Insights"
          subtitle="Spending patterns and predictions"
        >
          <MonthSwitcher month={month} onChange={setMonth} max={current} />
        </ScreenHeader>
      }
    >
      <View className="flex-row gap-2">
        <Panel padding="sm" className="flex-1 gap-0.5">
          <Text className="text-muted-foreground text-caption">
            Spent so far
          </Text>
          <Text className="text-title-lg font-semibold">
            {formatINR(total)}
          </Text>
        </Panel>
        <Panel padding="sm" className="flex-1 gap-0.5">
          <Text className="text-muted-foreground text-caption">
            {month === current ? 'Predicted month-end' : 'Month total'}
          </Text>
          <Text className="text-title-lg text-primary font-semibold">
            {formatINR(projected)}
          </Text>
        </Panel>
      </View>

      <View className="gap-3">
        <SectionHeader title="AI spending insights" icon={Sparkles} />
        {insights.length ? (
          insights.map(i => <InsightCard key={i.id} insight={i} />)
        ) : (
          <Panel>
            <Text className="text-muted-foreground text-body text-center">
              Add a few expenses to start seeing insights.
            </Text>
          </Panel>
        )}
      </View>

      {breakdown.length ? (
        <View className="gap-3">
          <SectionHeader title="By category" />
          <Panel className="gap-4">
            {breakdown.map(b => (
              <View key={b.category} className="gap-1.5">
                <View className="flex-row justify-between">
                  <View className="flex-row items-center gap-2">
                    <View
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: categoryColor(b.category, colors),
                      }}
                    />
                    <Text className="text-body">
                      {CATEGORY_LABEL[b.category]}
                    </Text>
                  </View>
                  <Text className="text-body font-semibold">
                    {formatINR(b.amountPaise)}{' '}
                    <Text className="text-muted-foreground text-caption">
                      {formatPercent(b.amountPaise / total)}
                    </Text>
                  </Text>
                </View>
                <ProgressBar value={b.amountPaise / total} />
              </View>
            ))}
          </Panel>
        </View>
      ) : null}
    </ScreenLayout>
  );
}
