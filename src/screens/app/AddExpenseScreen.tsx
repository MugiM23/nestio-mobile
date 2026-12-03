import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Panel } from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { actions } from '@/data/db';
import { useDb, useMe } from '@/data/hooks';
import {
  monthLabel,
  monthOf,
  shortDate,
  toISODate,
  todayISO,
} from '@/domain/dates';
import { parseRupees } from '@/domain/money';
import { CATEGORY_LABEL, isResidentOn, kindOf } from '@/domain/settlement';
import type { ExpenseCategory } from '@/domain/types';
import { CATEGORIES, CATEGORY_ICON } from '@/lib/categories';
import { cn } from '@/lib/utils';
import type { AppScreenProps } from '@/navigation/types';

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-1.5">
      <Text className="text-subtle text-caption font-semibold">{label}</Text>
      {children}
    </View>
  );
}

function Chip({
  selected,
  onPress,
  children,
}: {
  selected: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityState={{ selected }}
      className={cn(
        'flex-row items-center gap-1.5 rounded-full border px-3 py-2',
        selected ? 'bg-accent border-primary' : 'bg-card border-border',
      )}
    >
      {children}
    </Pressable>
  );
}

export function AddExpenseScreen({ navigation }: AppScreenProps<'AddExpense'>) {
  const db = useDb();
  const { id: myId } = useMe();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('groceries');
  const [date, setDate] = useState(todayISO());
  const [paidBy, setPaidBy] = useState(myId);
  const [error, setError] = useState<string | null>(null);

  const payers = db.members.filter(m => isResidentOn(m, date) || m.id === myId);
  const finalised = db.settlements[monthOf(date)]?.status === 'finalised';

  const save = () => {
    const paise = parseRupees(amount);
    if (!title.trim()) {
      return setError('Add a short description, e.g. "Vegetables".');
    }
    if (!paise) {
      return setError('Enter an amount greater than ₹0.');
    }
    if (finalised) {
      return setError(
        `${monthLabel(
          monthOf(date),
        )} is finalised. Ask the admin to reopen it.`,
      );
    }
    actions.addExpense({
      title: title.trim(),
      amountPaise: paise,
      category,
      date,
      paidBy,
    });
    navigation.goBack();
  };

  return (
    <ScreenLayout
      withTabBar={false}
      header={
        <ScreenHeader back title="Add expense" subtitle={db.householdName} />
      }
    >
      <Panel className="gap-4">
        <Field label="Amount (₹)">
          <Input
            value={amount}
            onChangeText={t => {
              setAmount(t.replace(/[^\d.]/g, ''));
              setError(null);
            }}
            placeholder="0"
            keyboardType="decimal-pad"
            className="h-14 text-[24px] font-bold"
            autoFocus
          />
        </Field>
        <Field label="Description">
          <Input
            value={title}
            onChangeText={t => {
              setTitle(t);
              setError(null);
            }}
            placeholder="Vegetables, Wi-Fi bill, Rent…"
            maxLength={60}
          />
        </Field>
      </Panel>

      <Field label="Category">
        <View className="flex-row flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <Chip
              key={c}
              selected={category === c}
              onPress={() => setCategory(c)}
            >
              <Icon
                as={CATEGORY_ICON[c]}
                size={14}
                className={
                  category === c ? 'text-primary' : 'text-muted-foreground'
                }
              />
              <Text
                className={cn(
                  'text-caption font-semibold',
                  category === c ? 'text-primary' : 'text-subtle',
                )}
              >
                {CATEGORY_LABEL[c]}
              </Text>
            </Chip>
          ))}
        </View>
        <Text className="text-muted-foreground text-caption">
          {kindOf(category) === 'mandatory'
            ? 'Mandatory: split across everyone living here this month, even if they move out mid-month.'
            : 'Daily: split only among members living here on the expense date.'}
        </Text>
      </Field>

      <Field label="Date">
        <View className="flex-row flex-wrap gap-2">
          {[0, 1, 2, 3].map(n => {
            const d = daysAgo(n);
            return (
              <Chip key={d} selected={date === d} onPress={() => setDate(d)}>
                <Text
                  className={cn(
                    'text-caption font-semibold',
                    date === d ? 'text-primary' : 'text-subtle',
                  )}
                >
                  {n === 0 ? 'Today' : n === 1 ? 'Yesterday' : shortDate(d)}
                </Text>
              </Chip>
            );
          })}
        </View>
      </Field>

      <Field label="Paid by">
        <View className="flex-row flex-wrap gap-2">
          {payers.map(m => (
            <Chip
              key={m.id}
              selected={paidBy === m.id}
              onPress={() => setPaidBy(m.id)}
            >
              <Avatar name={m.name} uri={m.avatarUrl} size={20} />
              <Text
                className={cn(
                  'text-caption font-semibold',
                  paidBy === m.id ? 'text-primary' : 'text-subtle',
                )}
              >
                {m.id === myId ? 'You' : m.name}
              </Text>
            </Chip>
          ))}
        </View>
      </Field>

      {error ? (
        <Text className="text-destructive text-caption">{error}</Text>
      ) : null}

      <Button onPress={save}>
        <Text>Save expense</Text>
      </Button>
    </ScreenLayout>
  );
}
