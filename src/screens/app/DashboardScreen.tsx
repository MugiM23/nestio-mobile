import {
  Bell,
  ChevronDown,
  CircleCheck,
  ClipboardCheck,
  Clock3,
  Handshake,
  KeyRound,
  Plus,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { DonutChart } from '@/components/common/DonutChart';
import {
  BalancePill,
  ExpenseRow,
  InsightCard,
  Stat,
} from '@/components/common/finance';
import { MonthSwitcher } from '@/components/common/MonthSwitcher';
import {
  Avatar,
  Divider,
  Panel,
  Pill,
  ProgressBar,
  SectionHeader,
} from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { FEATURES } from '@/config/env';
import { HouseholdSwitcher } from '@/components/household/HouseholdSwitcher';
import { HouseholdAvatar } from '@/components/household/HouseholdAvatar';
import {
  memberName,
  ROLE_LABEL,
  useAdminCounts,
  useDb,
  useExpenseMonths,
  useMe,
  useSettlement,
} from '@/data/hooks';
import { addMonths, monthOf, monthShort, todayISO } from '@/domain/dates';
import { buildInsights } from '@/domain/insights';
import { formatINR, formatPercent } from '@/domain/money';
import { categoryBreakdown, CATEGORY_LABEL } from '@/domain/settlement';
import { categoryColor } from '@/lib/categories';
import type { TabScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export function DashboardScreen({ navigation }: TabScreenProps<'Home'>) {
  const db = useDb();
  const { me, role, isAdmin, isOwner, id: myId } = useMe();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const { colors } = useTheme();
  const months = useExpenseMonths();
  const currentMonth = monthOf(todayISO());
  const [month, setMonth] = useState(months[0] ?? currentMonth);
  const settlement = useSettlement(month);
  const counts = useAdminCounts();

  const monthExpenses = useMemo(
    () =>
      db.expenses
        .filter(e => monthOf(e.date) === month)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [db.expenses, month],
  );
  const prevTotal = useMemo(
    () =>
      db.expenses
        .filter(e => monthOf(e.date) === addMonths(month, -1))
        .reduce((s, e) => s + e.amountPaise, 0),
    [db.expenses, month],
  );
  const breakdown = useMemo(
    () => categoryBreakdown(monthExpenses),
    [monthExpenses],
  );
  const insights = useMemo(
    () => buildInsights(month, db.expenses, db.members, db.budgetPaise),
    [month, db.expenses, db.members, db.budgetPaise],
  );

  const total = settlement.totalPaise;
  const mine = settlement.members.find(m => m.memberId === myId);
  const finalised = db.settlements[month]?.status === 'finalised';
  const budgetRatio = db.budgetPaise ? total / db.budgetPaise : 0;
  const change = prevTotal ? (total - prevTotal) / prevTotal : null;
  const ranked = [...settlement.members].sort(
    (a, b) => b.paidPaise - a.paidPaise,
  );
  const myBalance = mine?.balancePaise ?? 0;

  const pending: {
    icon: LucideIcon;
    title: string;
    subtitle: string;
    onPress: () => void;
    ownerOnly?: boolean;
  }[] = [
    {
      icon: UserPlus,
      title: `${counts.pendingRequests} request${
        counts.pendingRequests === 1 ? '' : 's'
      }`,
      subtitle: 'Pending approval',
      onPress: () => navigation.navigate('RegistrationPasscodes'),
    },
    {
      icon: KeyRound,
      title: `${counts.awaiting} passcode${counts.awaiting === 1 ? '' : 's'}`,
      subtitle: 'Awaiting activation',
      onPress: () => navigation.navigate('RegistrationPasscodes'),
    },
    {
      icon: Clock3,
      title: 'Rent due',
      subtitle: 'House rent upcoming',
      ownerOnly: true,
      onPress: () =>
        navigation.navigate('AdminSection', { section: 'recurring' }),
    },
    {
      icon: ClipboardCheck,
      title: `${monthShort(month)} settlement`,
      subtitle: finalised ? 'Finalised' : 'Ready to review',
      ownerOnly: true,
      onPress: () => navigation.navigate('Settle'),
    },
  ];

  return (
    <ScreenLayout
      header={
        <ScreenHeader
          titleContent={
            <View className="flex-1 gap-0.5">
              <View className="flex-row items-center gap-2">
                <Text className="text-muted-foreground text-caption">
                  {greeting()}, {me?.name}
                </Text>
                {isAdmin ? <Pill>{ROLE_LABEL[role].toUpperCase()}</Pill> : null}
              </View>
              <Pressable
                onPress={() => setSwitcherOpen(true)}
                className="flex-row items-center gap-1.5 active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel={`${db.householdName}. Switch household`}
              >
                <HouseholdAvatar
                  uri={db.household?.photoUri}
                  name={db.householdName}
                  size={24}
                />
                <Text
                  className="text-title-lg shrink font-semibold"
                  numberOfLines={1}
                >
                  {db.householdName}
                </Text>
                <Icon as={ChevronDown} size={18} className="text-subtle" />
              </Pressable>
            </View>
          }
          trailing={
            <View className="flex-row items-center gap-2">
              <Pressable
                accessibilityLabel={`Notifications, ${counts.pendingRequests} unread`}
                className="bg-card border-border h-10 w-10 items-center justify-center rounded-full border"
              >
                <Icon as={Bell} size={20} />
                {counts.pendingRequests > 0 ? (
                  <View className="bg-destructive absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full" />
                ) : null}
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('Profile')}
                accessibilityLabel="Profile"
              >
                <Avatar name={me?.name ?? '?'} uri={me?.avatarUrl} size={40} />
              </Pressable>
            </View>
          }
        >
          <MonthSwitcher month={month} onChange={setMonth} max={currentMonth} />
        </ScreenHeader>
      }
    >
      {/* Admin pending actions */}
      {isAdmin ? (
        <View className="gap-3">
          <SectionHeader
            title="Admin pending actions"
            icon={Sparkles}
            action="Open Admin"
            onAction={() => navigation.navigate('Admin')}
          />
          <View className="flex-row flex-wrap gap-2">
            {pending
              .filter(p => isOwner || !p.ownerOnly)
              .map(p => (
                <Pressable
                  key={p.subtitle}
                  onPress={p.onPress}
                  className="bg-accent border-border w-[48.5%] flex-row items-center justify-between rounded-lg border p-3 active:opacity-80"
                >
                  <View className="flex-1">
                    <Text className="text-title font-semibold">{p.title}</Text>
                    <Text
                      className="text-subtle text-caption"
                      numberOfLines={1}
                    >
                      {p.subtitle}
                    </Text>
                  </View>
                  <Icon as={p.icon} size={18} className="text-primary" />
                </Pressable>
              ))}
          </View>
        </View>
      ) : null}

      {/* Financial overview */}
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text role="heading" className="text-title font-semibold">
            Financial overview
          </Text>
          <Pill tone={finalised ? 'chip' : 'warning'} icon={CircleCheck}>
            {finalised ? 'Finalised' : 'Provisional'}
          </Pill>
        </View>

        <Panel className="gap-4">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-muted-foreground text-caption">
                Total household expenses
              </Text>
              <Text className="text-display font-bold">{formatINR(total)}</Text>
            </View>
            <Pill>{`${monthExpenses.length} txns`}</Pill>
          </View>
          <Divider />
          <View className="flex-row">
            <View className="flex-1">
              <Stat
                label="Your contribution"
                value={formatINR(mine?.paidPaise ?? 0)}
                valueClassName="text-primary"
              />
            </View>
            <View className="flex-1">
              <Stat
                label="Your expense share"
                value={formatINR(mine?.sharePaise ?? 0)}
              />
            </View>
          </View>
          <View className="flex-row gap-2">
            <Button
              className="flex-1"
              size="sm"
              onPress={() => navigation.navigate('AddExpense')}
            >
              <Icon as={Plus} size={16} />
              <Text>Add expense</Text>
            </Button>
            <Button
              className="flex-1"
              size="sm"
              variant="cta"
              onPress={() => navigation.navigate('Settle')}
            >
              <Icon as={Handshake} size={16} />
              <Text>Settle now</Text>
            </Button>
          </View>
        </Panel>

        <View className="flex-row gap-2">
          <Panel padding="sm" className="flex-1 gap-0.5">
            <Text className="text-muted-foreground text-caption">
              Your balance
            </Text>
            <Text
              className={`text-title font-semibold ${
                myBalance >= 0 ? 'text-primary' : 'text-destructive'
              }`}
            >
              {myBalance >= 0 ? 'Receive' : 'Pay'}{' '}
              {formatINR(Math.abs(myBalance))}
            </Text>
            <Text className="text-subtle text-caption">
              {myBalance >= 0 ? 'From roommates' : 'To roommates'}
            </Text>
          </Panel>
          <Panel padding="sm" className="flex-1 gap-0.5">
            <Text className="text-muted-foreground text-caption">
              Active members
            </Text>
            <Text className="text-title font-semibold">
              {settlement.members.length} roommates
            </Text>
            <Text className="text-subtle text-caption">
              {monthExpenses.length} total expenses
            </Text>
          </Panel>
        </View>
      </View>

      {/* Monthly budget */}
      <Panel className="gap-3">
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text role="heading" className="text-title font-semibold">
              Monthly budget
            </Text>
            <Text className="text-muted-foreground text-caption">
              Limit: {formatINR(db.budgetPaise)} • Spent {formatINR(total)} (
              {formatPercent(budgetRatio)})
            </Text>
          </View>
          {isOwner ? (
            <Button
              size="xs"
              variant="outline-primary"
              onPress={() =>
                navigation.navigate('AdminSection', { section: 'budget' })
              }
            >
              <Text>Edit</Text>
            </Button>
          ) : null}
        </View>
        <ProgressBar
          value={budgetRatio}
          tone={
            budgetRatio >= 1
              ? 'destructive'
              : budgetRatio >= 0.85
              ? 'warning'
              : 'primary'
          }
        />
        <View className="flex-row justify-between">
          <Text
            className={`text-caption font-semibold ${
              budgetRatio >= 1
                ? 'text-destructive'
                : budgetRatio >= 0.85
                ? 'text-warning'
                : 'text-primary'
            }`}
          >
            {budgetRatio >= 1
              ? 'Over budget'
              : budgetRatio >= 0.85
              ? 'Close to limit'
              : 'On track'}
          </Text>
          <Text className="text-subtle text-caption">
            {budgetRatio >= 1
              ? `${formatINR(total - db.budgetPaise)} over`
              : `${formatINR(db.budgetPaise - total)} remaining`}
          </Text>
        </View>
      </Panel>

      {/* Expense analytics */}
      {total > 0 ? (
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text role="heading" className="text-title font-semibold">
              Expense analytics
            </Text>
            {change !== null ? (
              <Pill tone={change > 0 ? 'warning' : 'chip'}>
                {`${change > 0 ? '+' : ''}${formatPercent(
                  change,
                )} vs ${monthShort(addMonths(month, -1))}`}
              </Pill>
            ) : null}
          </View>
          <Panel className="flex-row items-center gap-4">
            <DonutChart
              label="Total"
              value={formatINR(total)}
              slices={breakdown.map(b => ({
                value: b.amountPaise,
                color: categoryColor(b.category, colors),
              }))}
            />
            <View className="flex-1 gap-2">
              {breakdown.map(b => (
                <View
                  key={b.category}
                  className="flex-row items-center justify-between gap-2"
                >
                  <View className="flex-1 flex-row items-center gap-2">
                    <View
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: categoryColor(b.category, colors),
                      }}
                    />
                    <Text
                      className="text-subtle text-caption"
                      numberOfLines={1}
                    >
                      {CATEGORY_LABEL[b.category]}
                    </Text>
                  </View>
                  <Text className="text-caption font-semibold">
                    {formatPercent(b.amountPaise / total)}
                  </Text>
                </View>
              ))}
            </View>
          </Panel>
        </View>
      ) : null}

      {/* Household members */}
      <View className="gap-3">
        <SectionHeader
          title="Household members"
          action={isAdmin ? `Manage (${settlement.members.length})` : undefined}
          onAction={() =>
            navigation.navigate('AdminSection', { section: 'members' })
          }
        />
        <Panel padding="none">
          {ranked.map((m, i) => {
            const member = db.members.find(x => x.id === m.memberId);
            const name = member?.name ?? '';
            return (
              <View key={m.memberId}>
                {i > 0 ? <Divider /> : null}
                <View className="flex-row items-center justify-between gap-3 px-4 py-3">
                  <View className="flex-1 flex-row items-center gap-3">
                    <Avatar name={name} uri={member?.avatarUrl} />
                    <View className="flex-1">
                      <Text
                        className="text-title font-semibold"
                        numberOfLines={1}
                      >
                        {name}
                        {member && member.role !== 'member'
                          ? ` (${ROLE_LABEL[member.role]})`
                          : ''}
                      </Text>
                      <Text className="text-muted-foreground text-caption">
                        {formatINR(m.paidPaise)} •{' '}
                        {formatPercent(total ? m.paidPaise / total : 0)}
                      </Text>
                    </View>
                  </View>
                  <BalancePill balancePaise={m.balancePaise} />
                </View>
              </View>
            );
          })}
        </Panel>
      </View>

      {/* Recent transactions */}
      <View className="gap-3">
        <SectionHeader
          title="Recent transactions"
          action="View all expenses"
          onAction={() => navigation.navigate('Expenses')}
        />
        {monthExpenses.length ? (
          <Panel padding="none">
            {monthExpenses.slice(0, 5).map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Divider /> : null}
                <ExpenseRow
                  expense={e}
                  payerName={memberName(db.members, e.paidBy)}
                />
              </View>
            ))}
          </Panel>
        ) : (
          <Panel>
            <Text className="text-muted-foreground text-body text-center">
              No expenses yet this month.
            </Text>
          </Panel>
        )}
      </View>

      {/* AI insights */}
      {FEATURES.AI_INSIGHTS && insights.length ? (
        <View className="gap-3">
          <SectionHeader
            title="AI spending insights"
            icon={Sparkles}
            action="View all insights"
            onAction={() => navigation.navigate('Insights')}
          />
          <InsightCard insight={insights[0]} />
        </View>
      ) : null}
      <HouseholdSwitcher
        visible={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />
    </ScreenLayout>
  );
}
