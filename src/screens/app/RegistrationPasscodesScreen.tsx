import Clipboard from '@react-native-clipboard/clipboard';
import { Copy } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Share, View } from 'react-native';
import { Panel, Pill, SectionHeader } from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { actions } from '@/data/db';
import { useDb, useMe } from '@/data/hooks';
import { longDate } from '@/domain/dates';
import type { ActivationPasscode, Member } from '@/domain/types';
import { formatMobile, maskMobile } from '@/lib/phone';
import type { AppScreenProps } from '@/navigation/types';

const remaining = (expiresAt: number, now: number) => {
  const mins = Math.max(0, Math.floor((expiresAt - now) / 60_000));
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

/** Re-render every 30 s so countdowns stay fresh. */
function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function PasscodeCard({
  member,
  passcode,
  now,
  actorId,
}: {
  member: Member;
  passcode?: ActivationPasscode;
  now: number;
  actorId: string;
}) {
  const expired = passcode ? passcode.expiresAt <= now : false;
  const [copied, setCopied] = useState(false);

  const copy = () => {
    if (!passcode) {
      return;
    }
    Clipboard.setString(passcode.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const share = () =>
    passcode &&
    Share.share({
      message: `Hi ${member.name}, your Nestio activation passcode is ${
        passcode.code
      }. Sign in with your mobile number and use it to set your PIN. It expires in ${remaining(
        passcode.expiresAt,
        now,
      )}.`,
    });

  const revoke = () =>
    Alert.alert(
      'Revoke passcode?',
      `${member.name} won't be able to activate until you generate a new one.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Revoke',
          style: 'destructive',
          onPress: () => actions.revokePasscode(member.id, actorId),
        },
      ],
    );

  return (
    <Panel tone="primary" className="gap-3">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text className="text-title font-semibold">{member.name}</Text>
          <Text className="text-subtle mt-0.5 font-mono tracking-widest">
            +91 {maskMobile(member.mobile)}
          </Text>
        </View>
        <Pill tone={expired || !passcode ? 'warning' : 'chip'}>
          {!passcode
            ? 'No passcode'
            : expired
            ? 'Expired'
            : 'Awaiting activation'}
        </Pill>
      </View>

      {passcode ? (
        <>
          <View className="bg-background border-border flex-row items-center justify-between rounded-lg border p-3">
            <View>
              <Text className="text-muted-foreground text-caption">
                6-digit activation passcode
              </Text>
              <Text
                className={`font-mono text-headline mt-0.5 font-bold tracking-[6px] ${
                  expired
                    ? 'text-muted-foreground line-through'
                    : 'text-primary'
                }`}
                selectable
              >
                {passcode.code}
              </Text>
            </View>
            <Button
              size="xs"
              onPress={copy}
              disabled={expired}
              accessibilityLabel="Copy passcode"
            >
              <Icon as={Copy} size={14} />
              <Text>{copied ? 'Copied' : 'Copy'}</Text>
            </Button>
          </View>
          <Text className="text-subtle text-caption">
            {expired
              ? 'This passcode has expired. Regenerate to send a new one.'
              : `Valid for ${remaining(
                  passcode.expiresAt,
                  now,
                )} • Invalidated automatically once ${
                  member.name
                } sets their personal login PIN.`}
          </Text>
        </>
      ) : (
        <Text className="text-subtle text-caption">
          The passcode was revoked. Generate a new one to let {member.name}{' '}
          activate.
        </Text>
      )}

      <View className="flex-row gap-2">
        <Button
          size="xs"
          variant="outline-primary"
          className="flex-1"
          onPress={() => actions.regeneratePasscode(member.id, actorId)}
        >
          <Text>{passcode ? 'Regenerate' : 'Generate'}</Text>
        </Button>
        <Button
          size="xs"
          variant="outline"
          className="flex-1"
          onPress={share}
          disabled={!passcode || expired}
        >
          <Text>Share</Text>
        </Button>
        <Button
          size="xs"
          variant="destructive-soft"
          className="flex-1"
          onPress={revoke}
          disabled={!passcode}
        >
          <Text>Revoke</Text>
        </Button>
      </View>
    </Panel>
  );
}

export function RegistrationPasscodesScreen(
  _props: AppScreenProps<'RegistrationPasscodes'>,
) {
  const { members, passcodes, requests } = useDb();
  const { id: actorId } = useMe();
  const now = useNow();
  const awaiting = members.filter(m => m.status === 'awaiting_activation');

  const reject = (id: string, name: string) =>
    Alert.alert('Reject request?', `${name} will need to request again.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: () => actions.rejectRequest(id, actorId),
      },
    ]);

  return (
    <ScreenLayout
      withTabBar={false}
      header={
        <ScreenHeader
          back
          title="Registration & Passcodes"
          subtitle="Admin-only approval & activation codes"
        />
      }
    >
      <View className="gap-3">
        <SectionHeader
          title={
            awaiting.length > 1
              ? 'Activation passcodes'
              : 'Active activation passcode'
          }
        />
        {awaiting.length ? (
          awaiting.map(m => (
            <PasscodeCard
              key={m.id}
              member={m}
              passcode={passcodes.find(p => p.memberId === m.id)}
              now={now}
              actorId={actorId}
            />
          ))
        ) : (
          <Panel>
            <Text className="text-muted-foreground text-body text-center">
              No members are waiting to activate.
            </Text>
          </Panel>
        )}
      </View>

      <View className="gap-3">
        <SectionHeader title={`Pending requests (${requests.length})`} />
        {requests.length === 0 ? (
          <Panel>
            <Text className="text-muted-foreground text-body text-center">
              No pending requests.
            </Text>
          </Panel>
        ) : null}
        {requests.map(r => (
          <Panel key={r.id} className="gap-3">
            <View className="flex-row items-start justify-between gap-2">
              <View className="flex-1">
                <Text className="text-title font-semibold">{r.name}</Text>
                <Text className="text-subtle font-mono tracking-widest">
                  +91 {formatMobile(r.mobile)}
                </Text>
                <Text className="text-muted-foreground text-caption mt-1">
                  Requested: {longDate(r.requestedOn)}
                </Text>
              </View>
              <Pill tone="warning">Pending</Pill>
            </View>
            <View className="flex-row gap-2">
              <Button
                size="sm"
                className="flex-1"
                onPress={() => actions.approveRequest(r.id, actorId)}
              >
                <Text>Approve & Generate</Text>
              </Button>
              <Button
                size="sm"
                variant="destructive-soft"
                className="flex-1"
                onPress={() => reject(r.id, r.name)}
              >
                <Text>Reject</Text>
              </Button>
            </View>
          </Panel>
        ))}
      </View>
    </ScreenLayout>
  );
}
