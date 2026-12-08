import React, { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { CodeInput } from '@/components/common/CodeInput';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import type { AuthScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { toApiError } from '@/services/api';
import { useTheme } from '@/theme';
import { AuthLayout, FormError } from './AuthLayout';

const PIN_LENGTH = 4;
const WEAK = new Set(['0000', '1111', '1234', '4321', '2222', '9999']);

/** Step 2 of first sign-in: choose and confirm a personal PIN. */
export function SetPinScreen({ navigation, route }: AuthScreenProps<'SetPin'>) {
  const { mobile, passcode, name } = route.params;
  const { activate } = useAuth();
  const { colors } = useTheme();
  const [step, setStep] = useState<'choose' | 'confirm'>('choose');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onNext = async () => {
    if (step === 'choose') {
      if (WEAK.has(pin)) {
        return setError('That PIN is too easy to guess. Choose another.');
      }
      setError(null);
      return setStep('confirm');
    }
    if (confirm !== pin) {
      setConfirm('');
      return setError("PINs don't match. Try again.");
    }
    setBusy(true);
    try {
      // AuthProvider flips to signed-in → RootNavigator shows the app.
      await activate({ mobile, passcode, pin, name });
    } catch (e) {
      setError(toApiError(e).message);
      setBusy(false);
    }
  };

  const value = step === 'choose' ? pin : confirm;
  return (
    <AuthLayout
      title={step === 'choose' ? 'Set your login PIN' : 'Confirm your PIN'}
      description={
        step === 'choose'
          ? "Choose a 4-digit PIN. You'll use it with your mobile number every time you sign in."
          : 'Enter the same 4 digits again.'
      }
      onBack={() => {
        if (step === 'confirm') {
          setStep('choose');
          setConfirm('');
          setError(null);
        } else {
          navigation.goBack();
        }
      }}
    >
      <CodeInput
        key={step}
        label={step === 'choose' ? 'New PIN' : 'Confirm PIN'}
        length={PIN_LENGTH}
        value={value}
        onChange={v => {
          (step === 'choose' ? setPin : setConfirm)(v);
          setError(null);
        }}
        secure
        error={!!error}
      />
      <FormError message={error} />
      <Button onPress={onNext} disabled={busy || value.length !== PIN_LENGTH}>
        {busy ? (
          <ActivityIndicator color={colors['primary-foreground']} />
        ) : (
          <Text>{step === 'choose' ? 'Continue' : 'Set PIN & sign in'}</Text>
        )}
      </Button>
    </AuthLayout>
  );
}
