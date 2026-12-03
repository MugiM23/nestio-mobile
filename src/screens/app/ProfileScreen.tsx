import { LogOut } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import {
  Avatar,
  Panel,
  Pill,
  SectionHeader,
} from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useDb, useMe } from '@/data/hooks';
import { formatMobile } from '@/lib/phone';
import type { AppScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme';

export function ProfileScreen(_props: AppScreenProps<'Profile'>) {
  const { signOut } = useAuth();
  const { me, isAdmin } = useMe();
  const { householdName } = useDb();
  const { preference, setPreference } = useTheme();

  return (
    <ScreenLayout
      withTabBar={false}
      header={<ScreenHeader back title="Profile" />}
    >
      <Panel className="items-center gap-2 py-6">
        <Avatar name={me?.name ?? '?'} uri={me?.avatarUrl} size={72} />
        <Text className="text-headline-sm font-semibold">{me?.name}</Text>
        <Text className="text-subtle font-mono">
          +91 {formatMobile(me?.mobile ?? '')}
        </Text>
        <Pill>
          {isAdmin ? `ADMIN • ${householdName}` : `MEMBER • ${householdName}`}
        </Pill>
      </Panel>

      <View className="gap-3">
        <SectionHeader title="Appearance" />
        <View className="flex-row gap-2">
          {(['light', 'dark', 'system'] as const).map(option => (
            <Button
              key={option}
              size="sm"
              variant={preference === option ? 'default' : 'outline'}
              className="flex-1"
              onPress={() => setPreference(option)}
            >
              <Text className="capitalize">{option}</Text>
            </Button>
          ))}
        </View>
      </View>

      <Button variant="destructive-soft" onPress={signOut}>
        <Icon as={LogOut} size={18} />
        <Text>Sign out</Text>
      </Button>
    </ScreenLayout>
  );
}
