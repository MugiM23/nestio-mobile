import { Eye, EyeOff } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import type { AuthScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { toApiError } from '@/services/api';
import { useTheme } from '@/theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen(_props: AuthScreenProps<'Login'>) {
  const { signIn } = useAuth();
  const { colors } = useTheme();
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      return setError('Please enter a valid email address.');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    setError(null);
    setSubmitting(true);
    try {
      // On success AuthProvider flips status → RootNavigator shows App stack.
      await signIn({ email: trimmed, password });
    } catch (e) {
      setError(toApiError(e).message);
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-row justify-end px-4">
          <ThemeToggle />
        </View>
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 pb-10"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-8 items-center gap-4">
            <Logo size={72} />
            <View className="items-center gap-1">
              <Text variant="h3">Welcome back</Text>
              <Text variant="muted">Sign in to continue to Nestio</Text>
            </View>
          </View>

          <Card>
            <CardContent className="gap-5">
              <View className="gap-2">
                <Label nativeID="email-label">Email</Label>
                <Input
                  aria-labelledby="email-label"
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  value={email}
                  onChangeText={setEmail}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  editable={!submitting}
                />
              </View>

              <View className="gap-2">
                <Label nativeID="password-label">Password</Label>
                <View className="justify-center">
                  <Input
                    ref={passwordRef}
                    aria-labelledby="password-label"
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    autoComplete="password"
                    textContentType="password"
                    returnKeyType="go"
                    value={password}
                    onChangeText={setPassword}
                    onSubmitEditing={onSubmit}
                    editable={!submitting}
                    className="pr-12"
                  />
                  <Pressable
                    onPress={() => setShowPassword(v => !v)}
                    accessibilityLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    hitSlop={10}
                    className="absolute right-3"
                  >
                    <Icon
                      as={showPassword ? EyeOff : Eye}
                      className="text-muted-foreground"
                      size={20}
                    />
                  </Pressable>
                </View>
              </View>

              {error ? (
                <Text className="text-destructive text-sm">{error}</Text>
              ) : null}

              <Button onPress={onSubmit} disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator color={colors['primary-foreground']} />
                ) : (
                  <Text>Sign in</Text>
                )}
              </Button>
            </CardContent>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
