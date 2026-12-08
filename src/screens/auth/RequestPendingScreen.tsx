import { Clock3 } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { IconCircle, Pill } from '@/components/common/primitives';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { formatMobile } from '@/lib/phone';
import type { AuthScreenProps } from '@/navigation/types';
import { AuthLayout } from './AuthLayout';

export function RequestPendingScreen({
  navigation,
  route,
}: AuthScreenProps<'RequestPending'>) {
  const { mobile, name } = route.params;
  return (
    <AuthLayout
      title="Request sent"
      description="The household's administrator needs to approve you before you can sign in."
      onBack={() => navigation.popToTop()}
    >
      <View className="items-center gap-3 py-2">
        <IconCircle icon={Clock3} size={56} />
        <View className="items-center gap-1">
          {name ? (
            <Text className="text-title font-semibold">{name}</Text>
          ) : null}
          <Text className="text-subtle font-mono">
            +91 {formatMobile(mobile)}
          </Text>
        </View>
        <Pill tone="warning">Pending approval</Pill>
        <Text className="text-muted-foreground text-caption text-center">
          When you're approved, ask your administrator for your 6-digit
          activation passcode, then sign in again with this number.
        </Text>
      </View>
      <Button variant="outline-primary" onPress={() => navigation.popToTop()}>
        <Text>Back to sign in</Text>
      </Button>
    </AuthLayout>
  );
}
