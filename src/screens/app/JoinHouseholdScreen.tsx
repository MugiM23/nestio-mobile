import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  Divider,
  Panel,
  Pill,
  Row,
  SectionHeader,
} from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { HouseholdAvatar } from '@/components/household/HouseholdAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { actions } from '@/data/db';
import { useDbState } from '@/data/hooks';
import { longDate } from '@/domain/dates';
import type { AppScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { FormError, InfoNote } from '@/screens/auth/AuthLayout';

/** Signed-in: ask to join another household with its invite code. */
export function JoinHouseholdScreen(_props: AppScreenProps<'JoinHousehold'>) {
  const { user } = useAuth();
  const { requests, households } = useDbState();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const myRequests = useMemo(
    () =>
      requests.flatMap(r => {
        const household = households.find(h => h.id === r.householdId);
        return r.accountId === user?.id && household
          ? [{ request: r, household }]
          : [];
      }),
    [requests, households, user?.id],
  );

  const onSubmit = () => {
    if (!user) {
      return;
    }
    if (code.trim().length < 4) {
      return setError('Enter the invite code the administrator shared.');
    }
    try {
      const household = actions.requestToJoin(user.id, code);
      setSentTo(household.name);
      setCode('');
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  return (
    <ScreenLayout
      withTabBar={false}
      header={
        <ScreenHeader
          back
          title="Join a household"
          subtitle="Its admin approves your request"
        />
      }
    >
      <Panel className="gap-3">
        <View className="gap-1">
          <Text
            nativeID="join-code-label"
            className="text-subtle text-caption font-semibold"
          >
            Household invite code
          </Text>
          <Input
            aria-labelledby="join-code-label"
            value={code}
            onChangeText={t => {
              setCode(t.toUpperCase());
              setError(null);
              setSentTo(null);
            }}
            placeholder="HOME-4821"
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="send"
            onSubmitEditing={onSubmit}
            className="font-mono tracking-widest"
            autoFocus
          />
        </View>
        <FormError message={error} />
        {sentTo ? (
          <Text className="text-primary text-caption" accessibilityRole="alert">
            Request sent to {sentTo}. It appears in your households once an
            admin approves it.
          </Text>
        ) : null}
        <Button onPress={onSubmit}>
          <Text>Send request</Text>
        </Button>
      </Panel>

      {myRequests.length ? (
        <View className="gap-3">
          <SectionHeader title="Waiting for approval" />
          <Panel padding="none">
            {myRequests.map(({ request, household }, i) => (
              <View key={request.id}>
                {i > 0 ? <Divider /> : null}
                <Row
                  leading={
                    <HouseholdAvatar
                      uri={household.photoUri}
                      name={household.name}
                    />
                  }
                  title={household.name}
                  subtitle={`Requested ${longDate(request.requestedOn)}`}
                  trailing={<Pill tone="warning">Pending</Pill>}
                />
              </View>
            ))}
          </Panel>
        </View>
      ) : null}

      <InfoNote>
        Ask a household's owner or admin for its invite code. They'll find it on
        their Admin tab.
      </InfoNote>
    </ScreenLayout>
  );
}
