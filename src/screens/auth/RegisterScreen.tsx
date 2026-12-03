import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { formatMobile } from '@/lib/phone';
import type { AuthScreenProps } from '@/navigation/types';
import { toApiError } from '@/services/api';
import { authService } from '@/services/auth';
import { useTheme } from '@/theme';
import { AuthLayout, FormError, InfoNote } from './AuthLayout';

/** Unknown number → ask the household administrator to add you. */
export function RegisterScreen({
  navigation,
  route,
}: AuthScreenProps<'Register'>) {
  const { mobile } = route.params;
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      return setError('Please enter your full name.');
    }
    setBusy(true);
    setError(null);
    try {
      await authService.requestRegistration(trimmed, mobile);
      navigation.replace('RequestPending', { mobile, name: trimmed });
    } catch (e) {
      setError(toApiError(e).message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Request to join a household"
      description={`+91 ${formatMobile(
        mobile,
      )} isn't registered yet. Send a request and your administrator will approve it.`}
      onBack={() => navigation.goBack()}
      below={
        <InfoNote>
          Once approved, your administrator will share a 6-digit activation
          passcode with you.
        </InfoNote>
      }
    >
      <View className="gap-1">
        <Text
          nativeID="name-label"
          className="text-subtle text-caption font-semibold"
        >
          Full name
        </Text>
        <Input
          aria-labelledby="name-label"
          value={name}
          onChangeText={t => {
            setName(t);
            setError(null);
          }}
          placeholder="Arjun Verma"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="send"
          onSubmitEditing={onSubmit}
          editable={!busy}
          autoFocus
        />
      </View>
      <FormError message={error} />
      <Button onPress={onSubmit} disabled={busy}>
        {busy ? (
          <ActivityIndicator color={colors['primary-foreground']} />
        ) : (
          <Text>Send request</Text>
        )}
      </Button>
    </AuthLayout>
  );
}
