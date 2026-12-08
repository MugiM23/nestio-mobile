import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { ExpenseRow } from '@/components/common/finance';
import { MonthSwitcher } from '@/components/common/MonthSwitcher';
import { Divider, Panel, Pill } from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Text } from '@/components/ui/text';
import { actions } from '@/data/db';
import { memberName, useDb, useExpenseMonths, useMe } from '@/data/hooks';
import { longDate, monthOf, todayISO } from '@/domain/dates';
import { formatINR } from '@/domain/money';
import { CATEGORY_LABEL, kindOf } from '@/domain/settlement';
import type { Expense, ExpenseCategory } from '@/domain/types';
import { CATEGORIES } from '@/lib/categories';
import { cn } from '@/lib/utils';
import type { TabScreenProps } from '@/navigation/types';

export function ExpensesScreen(_props: TabScreenProps<'Expenses'>) {
  const db = useDb();
  const { isOwner, id: myId } = useMe();
  const months = useExpenseMonths();
  const current = monthOf(todayISO());
  const [month, setMonth] = useState(months[0] ?? current);
  const [filter, setFilter] = useState<ExpenseCategory | 'all'>('all');
  const finalised = db.settlements[month]?.status === 'finalised';

  const list = useMemo(
    () =>
      db.expenses
        .filter(
          e =>
            monthOf(e.date) === month &&
            (filter === 'all' || e.category === filter),
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [db.expenses, month, filter],
  );
  const byDate = useMemo(() => {
    const groups = new Map<string, Expense[]>();
    for (const e of list) {
      groups.set(e.date, [...(groups.get(e.date) ?? []), e]);
    }
    return [...groups];
  }, [list]);
  const total = list.reduce((s, e) => s + e.amountPaise, 0);

  const onPress = (e: Expense) => {
    const canDelete = !finalised && (isOwner || e.paidBy === myId);
    Alert.alert(
      e.title,
      `${formatINR(e.amountPaise)} • ${CATEGORY_LABEL[e.category]} (${kindOf(
        e.category,
      )})\nPaid by ${memberName(db.members, e.paidBy)} on ${longDate(e.date)}`,
      canDelete
        ? [
            { text: 'Close', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => actions.deleteExpense(e.id),
            },
          ]
        : [{ text: 'Close' }],
    );
  };

  return (
    <ScreenLayout
      header={
        <ScreenHeader
          title="Expenses"
          subtitle={`${list.length} transactions • ${formatINR(total)}`}
          trailing={finalised ? <Pill>Finalised</Pill> : null}
        >
          <MonthSwitcher month={month} onChange={setMonth} max={current} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
          >
            {(['all', ...CATEGORIES] as const).map(c => (
              <Pressable
                key={c}
                onPress={() => setFilter(c)}
                className={cn(
                  'rounded-full border px-3 py-1.5',
                  filter === c
                    ? 'bg-primary border-primary'
                    : 'border-border bg-card',
                )}
              >
                <Text
                  className={cn(
                    'text-caption font-semibold',
                    filter === c ? 'text-primary-foreground' : 'text-subtle',
                  )}
                >
                  {c === 'all' ? 'All' : CATEGORY_LABEL[c]}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </ScreenHeader>
      }
    >
      {byDate.length === 0 ? (
        <Panel>
          <Text className="text-muted-foreground text-body text-center">
            No expenses for this filter.
          </Text>
        </Panel>
      ) : null}
      {byDate.map(([date, items]) => (
        <View key={date} className="gap-2">
          <Text className="text-muted-foreground text-caption font-semibold">
            {longDate(date)}
          </Text>
          <Panel padding="none">
            {items.map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Divider /> : null}
                <ExpenseRow
                  expense={e}
                  payerName={memberName(db.members, e.paidBy)}
                  onLongPress={() => onPress(e)}
                />
              </View>
            ))}
          </Panel>
        </View>
      ))}
    </ScreenLayout>
  );
}
