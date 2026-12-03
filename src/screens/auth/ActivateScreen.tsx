import React, { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { CodeInput } from '@/components/common/CodeInput';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { formatMobile } from '@/lib/phone';
import type { AuthScreenProps } from '@/navigation/types';
import { toApiError } from '@/services/api';
import { authService } from '@/services/auth';
import { useTheme } from '@/theme';
import { AuthLayout, FormError, InfoNote } from './AuthLayout';

/** Step 1 of first sign-in: the passcode the administrator shared. */
export function ActivateScreen({
  navigation,
  route,
}: AuthScreenProps<'Activate'>) {
  const { mobile, name } = route.params;
  const { colors } = useTheme();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onVerify = async () => {
    if (code.length !== 6) {
      return setError('Enter all 6 digits of the passcode.');
    }
    setBusy(true);
    setError(null);
    try {
      await authService.verifyPasscode(mobile, code);
      navigation.replace('SetPin', { mobile, passcode: code, name });
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={
        name ? `Hi ${name}, activate your account` : 'Activate your account'
      }
      description={`Enter the 6-digit activation passcode your administrator shared for +91 ${formatMobile(
        mobile,
      )}.`}
      onBack={() => navigation.goBack()}
      below={
        <InfoNote>
          Passcodes are valid for 24 hours and stop working once you set your
          personal PIN.
        </InfoNote>
      }
    >
      <CodeInput
        label="6-digit activation passcode"
        length={6}
        value={code}
        onChange={v => {
          setCode(v);
          setError(null);
        }}
        error={!!error}
      />
      <FormError message={error} />
      <Button onPress={onVerify} disabled={busy || code.length !== 6}>
        {busy ? (
          <ActivityIndicator color={colors['primary-foreground']} />
        ) : (
          <Text>Verify passcode</Text>
        )}
      </Button>
    </AuthLayout>
  );
}
