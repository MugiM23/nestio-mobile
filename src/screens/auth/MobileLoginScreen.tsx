import { ArrowRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ENV } from '@/config/env';
import { isValidMobile } from '@/lib/phone';
import { cn } from '@/lib/utils';
import type { AuthScreenProps } from '@/navigation/types';
import { toApiError } from '@/services/api';
import { authService } from '@/services/auth';
import { useTheme } from '@/theme';
import { AuthLayout, FormError, InfoNote } from './AuthLayout';

export function MobileLoginScreen({
  navigation,
}: AuthScreenProps<'MobileLogin'>) {
  const { colors } = useTheme();
  const [mobile, setMobile] = useState('');
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onContinue = async () => {
    if (!isValidMobile(mobile)) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    setError(null);
    setBusy(true);
    try {
      const { status, name } = await authService.lookupMobile(mobile);
      switch (status) {
        case 'active':
          return navigation.navigate('PinLogin', { mobile, name });
        case 'awaiting_activation':
          return navigation.navigate('Activate', { mobile, name });
        case 'pending':
          return navigation.navigate('RequestPending', { mobile, name });
        case 'unknown':
          return navigation.navigate('Activate', { mobile, isNew: true });
        case 'inactive':
          return setError(
            'This number is no longer active in a household. Contact your administrator.',
          );
      }
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in with mobile number"
      description="Enter your 10-digit Indian mobile number to continue as a member or administrator."
      below={
        <View className="gap-3">
          <InfoNote>
            No SMS or WhatsApp OTP required. Members receive a 6-digit
            activation passcode from their administrator. A new number can
            create its own household and own it.
          </InfoNote>
          {ENV.USE_MOCK_AUTH ? (
            <Text className="text-muted-foreground text-caption text-center">
              Dev: admin 98765 43210 · member 98400 11111 · PIN 1234{'\n'}
              New member 98123 45621 · passcode 842916{'\n'}
              Any other number → sign up · invite code HOME-4821
            </Text>
          ) : null}
        </View>
      }
    >
      <View className="gap-1">
        <Text
          nativeID="mobile-label"
          className="text-subtle text-caption font-semibold"
        >
          Mobile number
        </Text>
        <View
          className={cn(
            'bg-background flex-row items-center overflow-hidden rounded-lg border',
            error
              ? 'border-destructive'
              : focused
              ? 'border-primary'
              : 'border-input',
          )}
        >
          <Text className="text-primary border-input border-r px-3 py-3 font-mono font-semibold tracking-widest">
            +91
          </Text>
          <TextInput
            aria-labelledby="mobile-label"
            value={mobile}
            onChangeText={t => {
              setMobile(t.replace(/\D/g, '').slice(0, 10));
              setError(null);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={onContinue}
            placeholder="98401 22410"
            placeholderTextColor={colors['muted-foreground']}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            maxLength={10}
            returnKeyType="go"
            editable={!busy}
            className="text-foreground flex-1 px-3 py-3 font-mono text-[15px] font-semibold tracking-widest"
          />
        </View>
      </View>

      <FormError message={error} />

      <Button onPress={onContinue} disabled={busy}>
        {busy ? (
          <ActivityIndicator color={colors['primary-foreground']} />
        ) : (
          <>
            <Text>Continue</Text>
            <Icon as={ArrowRight} size={18} />
          </>
        )}
      </Button>
    </AuthLayout>
  );
}
