import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { CodeInput } from '@/components/common/CodeInput';
import { Panel } from '@/components/common/primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { formatMobile } from '@/lib/phone';
import type { AuthScreenProps } from '@/navigation/types';
import { toApiError } from '@/services/api';
import { authService, type SignupCode } from '@/services/auth';
import { useTheme } from '@/theme';
import { AuthLayout, FormError, InfoNote } from './AuthLayout';

/**
 * Step 1 of first sign-in. Existing members enter the passcode their
 * administrator shared. A new number (`isNew`) gets a one-time code from the
 * server, shown here, and becomes the admin of a new household.
 */
export function ActivateScreen({
  navigation,
  route,
}: AuthScreenProps<'Activate'>) {
  const { mobile, name, isNew } = route.params;
  const { colors } = useTheme();
  const [code, setCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [signup, setSignup] = useState<SignupCode | null>(null);
  const [signupError, setSignupError] = useState<string | null>(null);

  const requestSignupCode = useCallback(async () => {
    setSignupError(null);
    try {
      setSignup(await authService.startSignup(mobile));
    } catch (e) {
      setSignupError(toApiError(e).message);
    }
  }, [mobile]);

  useEffect(() => {
    if (isNew) {
      requestSignupCode();
    }
  }, [isNew, requestSignupCode]);

  const onVerify = async () => {
    const trimmed = fullName.trim();
    if (isNew && trimmed.length < 2) {
      return setNameError('Please enter your full name.');
    }
    if (code.length !== 6) {
      return setError('Enter all 6 digits of the passcode.');
    }
    setBusy(true);
    setError(null);
    try {
      await authService.verifyPasscode(mobile, code);
      navigation.replace('SetPin', {
        mobile,
        passcode: code,
        name: isNew ? trimmed : name,
      });
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setBusy(false);
    }
  };

  const codeInput = (
    <>
      <CodeInput
        label={isNew ? 'Enter the 6-digit code' : '6-digit activation passcode'}
        length={6}
        value={code}
        onChange={v => {
          setCode(v);
          setError(null);
        }}
        error={!!error}
      />
      <FormError message={error} />
      <Button
        onPress={onVerify}
        disabled={busy || code.length !== 6 || (isNew && !signup)}
      >
        {busy ? (
          <ActivityIndicator color={colors['primary-foreground']} />
        ) : (
          <Text>{isNew ? 'Verify & continue' : 'Verify passcode'}</Text>
        )}
      </Button>
    </>
  );

  if (!isNew) {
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
        {codeInput}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      description={`+91 ${formatMobile(
        mobile,
      )} isn't registered yet. After you set your PIN you can create your household and you'll be its owner.`}
      onBack={() => navigation.goBack()}
      below={
        <View className="gap-3">
          <InfoNote>
            Keep this 6-digit code as your temporary password. Next you'll
            choose your own 4-digit PIN, which you can change whenever you like.
          </InfoNote>
          <Pressable
            onPress={() => navigation.replace('Register', { mobile })}
            accessibilityRole="link"
            className="items-center py-1"
          >
            <Text className="text-primary text-caption font-semibold">
              Joining someone else's household? Request to join instead
            </Text>
          </Pressable>
        </View>
      }
    >
      <Panel tone="primary" padding="sm" className="gap-1">
        <Text className="text-muted-foreground text-caption">
          Your one-time code (temporary password)
        </Text>
        {signup ? (
          <>
            <Text
              className="text-primary text-headline font-mono font-bold tracking-[6px]"
              accessibilityLabel={`One-time code ${signup.passcode
                .split('')
                .join(' ')}`}
              selectable
            >
              {signup.passcode}
            </Text>
            <Text className="text-subtle text-caption">
              Valid for 24 hours. Note it down — it is shown only once.
            </Text>
          </>
        ) : signupError ? (
          <View className="gap-2">
            <FormError message={signupError} />
            <Button size="xs" variant="outline" onPress={requestSignupCode}>
              <Text>Try again</Text>
            </Button>
          </View>
        ) : (
          <ActivityIndicator color={colors.primary} className="self-start" />
        )}
      </Panel>

      <View className="gap-1">
        <Text
          nativeID="admin-name-label"
          className="text-subtle text-caption font-semibold"
        >
          Your full name
        </Text>
        <Input
          aria-labelledby="admin-name-label"
          value={fullName}
          onChangeText={t => {
            setFullName(t);
            setNameError(null);
          }}
          placeholder="Arjun Verma"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          editable={!busy}
          aria-invalid={!!nameError}
          className={nameError ? 'border-destructive' : undefined}
        />
        <FormError message={nameError} />
      </View>

      {codeInput}
    </AuthLayout>
  );
}
