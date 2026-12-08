import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { FEATURES } from '@/config/env';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Panel } from '@/components/common/primitives';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

/** Brand header + centred card + footer, shared by every auth screen. */
export function AuthLayout({
  title,
  description,
  onBack,
  children,
  below,
}: {
  title: string;
  description?: string;
  onBack?: () => void;
  children: React.ReactNode;
  /** Rendered under the card (info panels, dev hints). */
  below?: React.ReactNode;
}) {
  return (
    <SafeAreaView className="bg-background flex-1">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-row items-center justify-between px-4">
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityLabel="Go back"
              className="bg-card border-border h-9 w-9 items-center justify-center rounded-full border"
            >
              <Icon as={ArrowLeft} size={20} />
            </Pressable>
          ) : (
            <View />
          )}
          <ThemeToggle />
        </View>

        <ScrollView
          contentContainerClassName="flex-grow justify-between gap-8 px-4 pb-6"
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center gap-2 pt-2">
            <Logo size={56} />
            <Text role="heading" className="text-headline font-bold">
              Nestio
            </Text>
            <Text className="text-subtle text-body max-w-xs text-center">
              {FEATURES.AI_INSIGHTS
                ? 'Shared household expenses, AI insights, and monthly settlements.'
                : 'Shared household expenses and monthly settlements.'}
            </Text>
          </View>

          <View className="gap-4">
            <Panel className="gap-4 p-6">
              <View className="gap-1">
                <Text role="heading" className="text-title-lg font-semibold">
                  {title}
                </Text>
                {description ? (
                  <Text className="text-muted-foreground text-caption">
                    {description}
                  </Text>
                ) : null}
              </View>
              {children}
            </Panel>
            {below}
          </View>

          <View className="items-center gap-2">
            <Text className="text-primary text-caption font-semibold">
              Need help? Contact your household administrator
            </Text>
            <Text className="text-muted-foreground text-caption">
              Role-based access • PIN & passcode secured
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Green info panel used under the login card. */
export function InfoNote({ children }: { children: React.ReactNode }) {
  return (
    <Panel tone="accent" padding="sm" className="flex-row items-start gap-2">
      <Icon as={ShieldCheck} size={18} className="text-primary mt-0.5" />
      <Text className="text-subtle text-caption flex-1">{children}</Text>
    </Panel>
  );
}

export function FormError({ message }: { message: string | null }) {
  return message ? (
    <Text className="text-destructive text-caption" accessibilityRole="alert">
      {message}
    </Text>
  ) : null;
}
