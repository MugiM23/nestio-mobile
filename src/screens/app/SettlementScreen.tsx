import { CircleCheck } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { MonthSwitcher } from '@/components/common/MonthSwitcher';
import { Panel, Pill, SectionHeader } from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { actions, isTransferRecorded } from '@/data/db';
import {
  memberName,
  ROLE_LABEL,
  useDb,
  useExpenseMonths,
  useMe,
  useSettlement,
} from '@/data/hooks';
import {
  monthLabel,
  monthOf,
  rangeLabel,
  shortDate,
  todayISO,
} from '@/domain/dates';
import { formatINR } from '@/domain/money';
import { CATEGORY_LABEL, type MemberSettlement } from '@/domain/settlement';
import type { ExpenseCategory, Role } from '@/domain/types';
import { cn } from '@/lib/utils';
import type { TabScreenProps } from '@/navigation/types';

function ObligationCard({
  s,
  name,
  role,
  departed,
}: {
  s: MemberSettlement;
  name: string;
  role?: Role;
  departed: boolean;
}) {
  const b = s.balancePaise;
  return (
    <Panel tone={departed ? 'warning' : 'default'} className="gap-2">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-0.5">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-title font-semibold">
              {name}
              {departed
                ? ' (Departed)'
                : role && role !== 'member'
                ? ` (${ROLE_LABEL[role]})`
                : ''}
            </Text>
            {departed ? (
              <Pill tone="warning">{`Left ${shortDate(s.activeTo)}`}</Pill>
            ) : null}
          </View>
          <Text className="text-muted-foreground text-caption">
            {s.fullMonth
              ? 'Full month'
              : `Active period: ${rangeLabel(s.activeFrom, s.activeTo)}`}{' '}
            • Paid {formatINR(s.paidPaise)}
          </Text>
        </View>
        <Text
          className={cn(
            'text-caption font-semibold',
            b >= 0 ? 'text-primary' : 'text-destructive',
          )}
        >
          {b === 0
            ? 'Settled'
            : b > 0
            ? `Receive ${formatINR(b)}`
            : `Pay ${formatINR(-b)}`}
        </Text>
      </View>

      <Panel tone="inset" padding="sm" className="gap-1">
        {s.lines.map((l, i) => (
          <View key={i} className="flex-row justify-between gap-3">
            <Text
              className={cn(
                'text-caption flex-1',
                l.excluded ? 'text-muted-foreground' : 'text-subtle',
              )}
            >
              {l.label}
            </Text>
            <Text
              className={cn(
                'text-caption',
                l.excluded ? 'text-muted-foreground' : 'text-subtle',
              )}
            >
              {formatINR(l.amountPaise)}
            </Text>
          </View>
        ))}
        <View className="border-border mt-1 flex-row justify-between border-t pt-1">
          <Text className="text-caption font-semibold">Total obligation</Text>
          <Text className="text-caption font-semibold">
            {formatINR(s.sharePaise)}
          </Text>
        </View>
      </Panel>
    </Panel>
  );
}

export function SettlementScreen(_props: TabScreenProps<'Settle'>) {
  const db = useDb();
  // Finalising and recording others' transfers is the owner's job.
  const { isOwner, id: actorId } = useMe();
  const months = useExpenseMonths(); // newest first
  // Settle in order: open the oldest month that isn't finalised yet.
  const firstOpen = [...months]
    .reverse()
    .find(m => db.settlements[m]?.status !== 'finalised');
  const [month, setMonth] = useState(
    firstOpen ?? months[0] ?? monthOf(todayISO()),
  );
  const s = useSettlement(month);
  const record = db.settlements[month];
  const finalised = record?.status === 'finalised';

  const ordered = useMemo(
    () =>
      [...s.members].sort(
        (a, b) =>
          Number(s.departedIds.includes(b.memberId)) -
          Number(s.departedIds.includes(a.memberId)),
      ),
    [s],
  );

  const mandatoryNames = (
    Object.keys(s.mandatoryByCategory) as ExpenseCategory[]
  )
    .map(c => CATEGORY_LABEL[c].replace(' salary', ''))
    .join(' + ');
  const pools = s.dailyPools;
  const unrecorded = s.transfers.filter(
    t => !isTransferRecorded(db, month, t),
  ).length;

  const finalise = () =>
    Alert.alert(
      `Finalise ${monthLabel(month)}?`,
      unrecorded
        ? `${unrecorded} transfer${
            unrecorded > 1 ? 's are' : ' is'
          } not recorded yet. Finalising locks the month's expenses.`
        : "This locks the month's expenses and obligations.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finalise',
          onPress: () =>
            actions.setSettlementStatus(month, 'finalised', actorId),
        },
      ],
    );

  return (
    <ScreenLayout
      header={
        <ScreenHeader
          title="Monthly settlement"
          subtitle={`${monthLabel(month)}${
            s.departedIds.length ? ' • Mid-month departure rule' : ''
          }`}
          trailing={
            <Pill
              tone={finalised ? 'chip' : 'warning'}
              icon={finalised ? CircleCheck : undefined}
            >
              {finalised ? 'Finalised' : 'Pending finalise'}
            </Pill>
          }
        >
          {months.length ? (
            <MonthSwitcher
              month={month}
              onChange={setMonth}
              min={months[months.length - 1]}
              max={months[0]}
            />
          ) : null}
        </ScreenHeader>
      }
    >
      {/* Summary */}
      <Panel className="gap-3">
        <View className="flex-row items-start justify-between gap-2">
          <View>
            <Text className="text-muted-foreground text-caption">
              Total household expenses
            </Text>
            <Text className="text-display font-bold">
              {formatINR(s.totalPaise)}
            </Text>
          </View>
          <Pill>
            {`${s.members.length} members${
              s.departedIds.length ? ` (${s.departedIds.length} left)` : ''
            }`}
          </Pill>
        </View>
        <View className="border-border flex-row gap-2 border-t pt-3">
          <View className="flex-1 gap-0.5">
            <Text className="text-muted-foreground text-caption">
              Mandatory{mandatoryNames ? ` (${mandatoryNames})` : ''}
            </Text>
            <Text className="text-title font-semibold">
              {formatINR(s.mandatoryPaise)}
            </Text>
            <Text className="text-subtle text-caption">
              Full share for all {s.members.length}
            </Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-muted-foreground text-caption">
              Daily & variable
            </Text>
            <Text className="text-primary text-title font-semibold">
              {formatINR(s.dailyPaise)}
            </Text>
            <Text className="text-subtle text-caption">
              {pools.length > 1
                ? pools
                    .map(
                      p => `${formatINR(p.totalPaise)} ÷ ${p.memberIds.length}`,
                    )
                    .join(' + ')
                : 'Split by residency dates'}
            </Text>
          </View>
        </View>
      </Panel>

      {/* Obligations */}
      <View className="gap-3">
        <SectionHeader title="Individual obligations" />
        {ordered.map(m => (
          <ObligationCard
            key={m.memberId}
            s={m}
            name={memberName(db.members, m.memberId)}
            role={db.members.find(x => x.id === m.memberId)?.role}
            departed={s.departedIds.includes(m.memberId)}
          />
        ))}
      </View>

      {/* Who pays whom */}
      <View className="gap-3">
        <SectionHeader title="Who should pay whom" />
        <Panel className="gap-3">
          {s.transfers.length === 0 ? (
            <Text className="text-muted-foreground text-body">
              Everyone is settled up.
            </Text>
          ) : null}
          {s.transfers.map(t => {
            const done = isTransferRecorded(db, month, t);
            const canRecord =
              !finalised && (isOwner || t.from === actorId || t.to === actorId);
            return (
              <View
                key={`${t.from}-${t.to}`}
                className="flex-row items-center justify-between gap-3"
              >
                <Text
                  className={cn(
                    'text-body flex-1',
                    done && 'text-muted-foreground line-through',
                  )}
                >
                  {memberName(db.members, t.from)} pays{' '}
                  {memberName(db.members, t.to)}{' '}
                  <Text className="text-primary font-semibold">
                    {formatINR(t.amountPaise)}
                  </Text>
                </Text>
                {done ? (
                  <Pressable
                    disabled={!canRecord}
                    onPress={() =>
                      actions.toggleTransferRecorded(month, t, actorId)
                    }
                    accessibilityLabel="Recorded. Tap to undo"
                  >
                    <Pill tone="chip" icon={CircleCheck}>
                      Recorded
                    </Pill>
                  </Pressable>
                ) : (
                  <Button
                    size="xs"
                    disabled={!canRecord}
                    onPress={() =>
                      actions.toggleTransferRecorded(month, t, actorId)
                    }
                  >
                    <Text>Record</Text>
                  </Button>
                )}
              </View>
            );
          })}
          <Text className="text-muted-foreground text-caption">
            Settlement transfers are recorded separately and never counted as
            new household expenses.
          </Text>
          {isOwner ? (
            finalised ? (
              <Button
                variant="outline-primary"
                onPress={() =>
                  actions.setSettlementStatus(month, 'open', actorId)
                }
              >
                <Text>Reopen settlement</Text>
              </Button>
            ) : (
              <Button
                variant="cta"
                onPress={finalise}
                disabled={s.totalPaise === 0}
              >
                <Icon as={CircleCheck} size={18} />
                <Text>Finalise Monthly Settlement</Text>
              </Button>
            )
          ) : null}
        </Panel>
      </View>
    </ScreenLayout>
  );
}
