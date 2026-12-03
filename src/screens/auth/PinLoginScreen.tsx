import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { CodeInput } from '@/components/common/CodeInput';
import { Text } from '@/components/ui/text';
import { formatMobile } from '@/lib/phone';
import type { AuthScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { toApiError } from '@/services/api';
import { useTheme } from '@/theme';
import { AuthLayout, FormError, InfoNote } from './AuthLayout';

const PIN_LENGTH = 4;

export function PinLoginScreen({
  navigation,
  route,
}: AuthScreenProps<'PinLogin'>) {
  const { mobile, name } = route.params;
  const { signIn } = useAuth();
  const { colors } = useTheme();
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Submit as soon as the last digit is typed.
  useEffect(() => {
    if (pin.length !== PIN_LENGTH) {
      return;
    }
    let cancelled = false;
    setBusy(true);
    signIn({ mobile, pin }).catch(e => {
      if (!cancelled) {
        setError(toApiError(e).message);
        setPin('');
        setBusy(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pin, mobile, signIn]);

  return (
    <AuthLayout
      title={name ? `Welcome back, ${name}` : 'Enter your PIN'}
      description={`Enter the 4-digit PIN for +91 ${formatMobile(mobile)}.`}
      onBack={() => navigation.goBack()}
      below={
        <InfoNote>
          Forgot your PIN? Ask your household administrator for a reset
          passcode.
        </InfoNote>
      }
    >
      <CodeInput
        label="4-digit PIN"
        length={PIN_LENGTH}
        value={pin}
        onChange={v => {
          setPin(v);
          setError(null);
        }}
        secure
        error={!!error}
      />
      <FormError message={error} />
      <View className="h-6 items-center justify-center">
        {busy ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text className="text-primary text-caption font-semibold">
              Not you? Change number
            </Text>
          </Pressable>
        )}
      </View>
    </AuthLayout>
  );
}
