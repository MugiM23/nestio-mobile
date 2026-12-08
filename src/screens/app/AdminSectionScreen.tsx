import { CircleCheck } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import {
  Avatar,
  Divider,
  IconCircle,
  Panel,
  Pill,
  type PillTone,
  Row,
} from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { actions } from '@/data/db';
import {
  memberName,
  ROLE_LABEL,
  useDb,
  useExpenseMonths,
  useMe,
} from '@/data/hooks';
import { longDate, monthLabel, monthOf, todayISO } from '@/domain/dates';
import { formatINR, parseRupees, rupeesToPaise } from '@/domain/money';
import { CATEGORY_LABEL, MANDATORY_CATEGORIES } from '@/domain/settlement';
import type { ExpenseCategory, Member, MemberStatus } from '@/domain/types';
import { CATEGORIES, CATEGORY_ICON } from '@/lib/categories';
import { formatMobile } from '@/lib/phone';
import type { AdminSectionKey, AppScreenProps } from '@/navigation/types';

const TITLES: Record<AdminSectionKey, [string, string]> = {
  members: ['Member Management', 'Active, leaving, and blocked members'],
  'sharing-rules': [
    'Expense Sharing Rules',
    'Mandatory vs residency-based splits',
  ],
  recurring: ['Recurring Expenses', 'Monthly bills to add each cycle'],
  budget: ['Household Budget', 'Monthly spending target'],
  'settlement-admin': [
    'Settlement Management',
    'Finalise or reopen monthly cycles',
  ],
  audit: ['Audit History', 'Administrative actions'],
};

const STATUS: Record<MemberStatus, [string, PillTone]> = {
  active: ['Active', 'chip'],
  awaiting_activation: ['Awaiting activation', 'warning'],
  departed: ['Departed', 'neutral'],
  blocked: ['Blocked', 'danger-soft'],
};

/* ── Members ─────────────────────────────────────────────────────────── */

function Members() {
  const { members } = useDb();
  const { id: actorId, isOwner } = useMe();

  // The owner manages everyone else; delegate admins only plain members.
  const canManage = (m: Member) =>
    m.id !== actorId &&
    m.role !== 'owner' &&
    m.status !== 'awaiting_activation' &&
    (isOwner || m.role === 'member');

  const manage = (m: Member) => {
    if (!canManage(m)) {
      return;
    }
    const roleOpts =
      isOwner && m.status === 'active'
        ? [
            m.role === 'admin'
              ? {
                  text: 'Remove as admin',
                  onPress: () => actions.setMemberRole(m.id, 'member', actorId),
                }
              : {
                  text: 'Make admin',
                  onPress: () => actions.setMemberRole(m.id, 'admin', actorId),
                },
          ]
        : [];
    const statusOpts =
      m.status === 'active'
        ? [
            {
              text: 'Mark as departed today',
              onPress: () => actions.setMemberStatus(m.id, 'departed', actorId),
            },
            {
              text: 'Block',
              style: 'destructive' as const,
              onPress: () => actions.setMemberStatus(m.id, 'blocked', actorId),
            },
          ]
        : [
            {
              text: 'Make active again',
              onPress: () => actions.setMemberStatus(m.id, 'active', actorId),
            },
          ];
    const cancel = { text: 'Cancel', style: 'cancel' as const };
    const mobile = `+91 ${formatMobile(m.mobile)}`;
    const showStatus = () =>
      Alert.alert(m.name, mobile, [...statusOpts, cancel]);
    if (!roleOpts.length) {
      return showStatus();
    }
    // Android alerts hold at most three buttons, so status is a second step.
    Alert.alert(
      m.name,
      `${mobile}\n${
        m.role === 'admin'
          ? 'Admin: can approve members and give out passcodes.'
          : 'Admins can approve members and give out passcodes.'
      }`,
      [...roleOpts, { text: 'Change status…', onPress: showStatus }, cancel],
    );
  };

  return (
    <Panel padding="none">
      {members.map((m, i) => (
        <View key={m.id}>
          {i > 0 ? <Divider /> : null}
          <Row
            onPress={canManage(m) ? () => manage(m) : undefined}
            leading={<Avatar name={m.name} uri={m.avatarUrl} />}
            title={`${m.name}${
              m.role === 'member' ? '' : ` (${ROLE_LABEL[m.role]})`
            }`}
            subtitle={
              m.leftOn
                ? `${longDate(m.joinedOn)} – ${longDate(m.leftOn)}`
                : `Since ${longDate(m.joinedOn)}`
            }
            trailing={
              <Pill tone={STATUS[m.status][1]}>{STATUS[m.status][0]}</Pill>
            }
          />
        </View>
      ))}
    </Panel>
  );
}

/* ── Sharing rules ───────────────────────────────────────────────────── */

function RuleBlock({
  title,
  body,
  cats,
}: {
  title: string;
  body: string;
  cats: ExpenseCategory[];
}) {
  return (
    <Panel className="gap-3">
      <Text className="text-title font-semibold">{title}</Text>
      <Text className="text-subtle text-caption">{body}</Text>
      <View className="flex-row flex-wrap gap-2">
        {cats.map(c => (
          <Pill key={c} icon={CATEGORY_ICON[c]}>
            {CATEGORY_LABEL[c]}
          </Pill>
        ))}
      </View>
    </Panel>
  );
}

function SharingRules() {
  const group = (mandatory: boolean) =>
    CATEGORIES.filter(c => MANDATORY_CATEGORIES.has(c) === mandatory);
  return (
    <>
      <RuleBlock
        title="Mandatory — full share"
        body="Split evenly across everyone who lived in the home during the month, even if they moved in or out mid-month."
        cats={group(true)}
      />
      <RuleBlock
        title="Daily & variable — by residency"
        body="Split only among members living in the home on the date of each expense. A member who leaves on the 15th pays nothing towards spending after that day."
        cats={group(false)}
      />
      <Text className="text-muted-foreground text-caption">
        Editing which categories are mandatory comes with the nestio-api
        integration.
      </Text>
    </>
  );
}

/* ── Recurring ───────────────────────────────────────────────────────── */

const RECURRING: {
  title: string;
  category: ExpenseCategory;
  rupees: number;
  day: number;
}[] = [
  { title: 'House rent', category: 'rent', rupees: 15000, day: 1 },
  { title: 'Maid salary', category: 'maid', rupees: 3000, day: 5 },
  { title: 'Electricity bill', category: 'utilities', rupees: 1450, day: 10 },
  { title: 'Wi-Fi', category: 'utilities', rupees: 2035, day: 24 },
];

function Recurring() {
  const { expenses, settlements } = useDb();
  const { id: actorId } = useMe();
  const month = monthOf(todayISO());
  const finalised = settlements[month]?.status === 'finalised';

  return (
    <Panel padding="none">
      {RECURRING.map((r, i) => {
        const added = expenses.some(
          e => monthOf(e.date) === month && e.title === r.title,
        );
        return (
          <View key={r.title}>
            {i > 0 ? <Divider /> : null}
            <Row
              leading={<IconCircle icon={CATEGORY_ICON[r.category]} />}
              title={r.title}
              subtitle={`${formatINR(
                rupeesToPaise(r.rupees),
              )} • every month on day ${r.day}`}
              trailing={
                added ? (
                  <Pill icon={CircleCheck}>Added</Pill>
                ) : (
                  <Button
                    size="xs"
                    disabled={finalised}
                    onPress={() =>
                      actions.addExpense({
                        title: r.title,
                        amountPaise: rupeesToPaise(r.rupees),
                        category: r.category,
                        date: `${month}-${String(r.day).padStart(2, '0')}`,
                        paidBy: actorId,
                      })
                    }
                  >
                    <Text>
                      Add for {monthLabel(month).split(' ')[0].slice(0, 3)}
                    </Text>
                  </Button>
                )
              }
            />
          </View>
        );
      })}
    </Panel>
  );
}

/* ── Budget ──────────────────────────────────────────────────────────── */

function Budget() {
  const { budgetPaise } = useDb();
  const { id: actorId } = useMe();
  const [value, setValue] = useState(String(budgetPaise / 100));
  const [saved, setSaved] = useState(false);
  const parsed = parseRupees(value);

  return (
    <Panel className="gap-3">
      <Text className="text-subtle text-caption font-semibold">
        Monthly budget (₹)
      </Text>
      <Input
        value={value}
        onChangeText={t => {
          setValue(t.replace(/[^\d.]/g, ''));
          setSaved(false);
        }}
        keyboardType="decimal-pad"
        className="h-14 text-[22px] font-bold"
      />
      <Text className="text-muted-foreground text-caption">
        Everyone sees progress against this on the dashboard. Current:{' '}
        {formatINR(budgetPaise)}.
      </Text>
      <Button
        disabled={!parsed || parsed === budgetPaise}
        onPress={() => {
          if (parsed) {
            actions.setBudget(parsed, actorId);
            setSaved(true);
          }
        }}
      >
        <Text>{saved ? 'Saved' : 'Save budget'}</Text>
      </Button>
    </Panel>
  );
}

/* ── Settlement cycles ───────────────────────────────────────────────── */

function SettlementCycles() {
  const { settlements } = useDb();
  const { id: actorId } = useMe();
  const months = useExpenseMonths();
  return (
    <Panel padding="none">
      {months.map((m, i) => {
        const finalised = settlements[m]?.status === 'finalised';
        return (
          <View key={m}>
            {i > 0 ? <Divider /> : null}
            <Row
              title={monthLabel(m)}
              subtitle={`${
                settlements[m]?.recorded.length ?? 0
              } transfers recorded`}
              trailing={
                <Button
                  size="xs"
                  variant={finalised ? 'outline-primary' : 'cta'}
                  onPress={() =>
                    actions.setSettlementStatus(
                      m,
                      finalised ? 'open' : 'finalised',
                      actorId,
                    )
                  }
                >
                  <Text>{finalised ? 'Reopen' : 'Finalise'}</Text>
                </Button>
              }
            />
          </View>
        );
      })}
    </Panel>
  );
}

/* ── Audit ───────────────────────────────────────────────────────────── */

function Audit() {
  const { audit, members } = useDb();
  if (!audit.length) {
    return (
      <Panel>
        <Text className="text-muted-foreground text-body text-center">
          No administrative actions yet. Approvals, passcodes, budget changes
          and settlements appear here.
        </Text>
      </Panel>
    );
  }
  return (
    <Panel padding="none">
      {audit.map((a, i) => (
        <View key={a.id}>
          {i > 0 ? <Divider /> : null}
          <View className="gap-0.5 px-4 py-3">
            <Text className="text-body">{a.action}</Text>
            <Text className="text-muted-foreground text-caption">
              {memberName(members, a.actorId)} •{' '}
              {new Date(a.at).toLocaleString()}
            </Text>
          </View>
        </View>
      ))}
    </Panel>
  );
}

const SECTIONS: Record<AdminSectionKey, React.ComponentType> = {
  members: Members,
  'sharing-rules': SharingRules,
  recurring: Recurring,
  budget: Budget,
  'settlement-admin': SettlementCycles,
  audit: Audit,
};

export function AdminSectionScreen({ route }: AppScreenProps<'AdminSection'>) {
  const { section } = route.params;
  const [title, subtitle] = TITLES[section];
  const Body = SECTIONS[section];
  return (
    <ScreenLayout
      withTabBar={false}
      header={<ScreenHeader back title={title} subtitle={subtitle} />}
    >
      <Body />
    </ScreenLayout>
  );
}
