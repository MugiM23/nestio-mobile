import {
  CalendarSync,
  ChevronRight,
  ClipboardCheck,
  History,
  KeyRound,
  PiggyBank,
  ShieldUser,
  SlidersHorizontal,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import {
  Divider,
  IconCircle,
  Panel,
  Pill,
  Row,
  SectionHeader,
} from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useAdminCounts, useDb } from '@/data/hooks';
import { formatINR } from '@/domain/money';
import { cn } from '@/lib/utils';
import type { AdminSectionKey, TabScreenProps } from '@/navigation/types';

function StatTile({
  label,
  value,
  valueClassName,
  highlight,
}: {
  label: string;
  value: number;
  valueClassName?: string;
  highlight?: boolean;
}) {
  return (
    <Panel
      tone={highlight ? 'accent' : 'default'}
      padding="sm"
      className="w-[48.5%] gap-1"
    >
      <Text
        className={cn(
          'text-caption',
          highlight ? 'text-subtle' : 'text-muted-foreground',
        )}
      >
        {label}
      </Text>
      <Text className={cn('text-headline-sm font-semibold', valueClassName)}>
        {value}
      </Text>
    </Panel>
  );
}

export function AdminHomeScreen({ navigation }: TabScreenProps<'Admin'>) {
  const counts = useAdminCounts();
  const { householdName, budgetPaise, audit } = useDb();

  const open = (section: AdminSectionKey) =>
    navigation.navigate('AdminSection', { section });
  const tools: {
    icon: LucideIcon;
    title: string;
    subtitle: string;
    badge?: number;
    onPress: () => void;
  }[] = [
    {
      icon: UserPlus,
      title: 'Registration Requests',
      subtitle: 'Approve or reject new roommates',
      badge: counts.pendingRequests,
      onPress: () => navigation.navigate('RegistrationPasscodes'),
    },
    {
      icon: Users,
      title: 'Member Management',
      subtitle: 'Active, leaving, and blocked members',
      onPress: () => open('members'),
    },
    {
      icon: KeyRound,
      title: 'Passcode Management',
      subtitle: '6-digit activation & PIN reset codes',
      onPress: () => navigation.navigate('RegistrationPasscodes'),
    },
    {
      icon: SlidersHorizontal,
      title: 'Expense Sharing Rules',
      subtitle: 'Mandatory rent/maid vs residency dates',
      onPress: () => open('sharing-rules'),
    },
    {
      icon: CalendarSync,
      title: 'Recurring Expense Management',
      subtitle: 'Rent, maid salary, electricity, Wi-Fi',
      onPress: () => open('recurring'),
    },
    {
      icon: PiggyBank,
      title: 'Household Budget',
      subtitle: `${formatINR(budgetPaise)} monthly target`,
      onPress: () => open('budget'),
    },
    {
      icon: ClipboardCheck,
      title: 'Monthly Settlement Management',
      subtitle: 'Finalise or reopen monthly cycles',
      onPress: () => open('settlement-admin'),
    },
    {
      icon: History,
      title: 'Audit History',
      subtitle: `${audit.length} logged administrative actions`,
      onPress: () => open('audit'),
    },
  ];

  return (
    <ScreenLayout
      header={
        <ScreenHeader
          title="Administration"
          subtitle={`${householdName} • Role: Administrator`}
          leading={<IconCircle icon={ShieldUser} size={36} />}
          trailing={<Pill>ADMIN</Pill>}
        />
      }
    >
      <View className="gap-3">
        <SectionHeader title="Household status" />
        <View className="flex-row flex-wrap justify-between gap-y-2">
          <StatTile label="Total members" value={counts.total} />
          <StatTile
            label="Active members"
            value={counts.active}
            valueClassName="text-primary"
          />
          <StatTile
            label="Pending requests"
            value={counts.pendingRequests}
            valueClassName="text-primary"
            highlight
          />
          <StatTile
            label="Awaiting activation"
            value={counts.awaiting}
            valueClassName="text-warning"
          />
        </View>
        <Panel padding="sm" className="flex-row items-center justify-between">
          <Text className="text-subtle text-body">
            Inactive / departed members
          </Text>
          <Text className="text-title font-semibold">{counts.inactive}</Text>
        </Panel>
      </View>

      <View className="gap-3">
        <SectionHeader title="Management console" />
        <Panel padding="none">
          {tools.map((t, i) => (
            <View key={t.title}>
              {i > 0 ? <Divider /> : null}
              <Row
                onPress={t.onPress}
                leading={<IconCircle icon={t.icon} size={36} />}
                title={t.title}
                subtitle={t.subtitle}
                trailing={
                  t.badge ? (
                    <Pill tone="danger">{t.badge}</Pill>
                  ) : (
                    <Icon
                      as={ChevronRight}
                      size={20}
                      className="text-muted-foreground"
                    />
                  )
                }
              />
            </View>
          ))}
        </Panel>
      </View>
    </ScreenLayout>
  );
}
