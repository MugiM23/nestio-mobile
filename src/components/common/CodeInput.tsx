import React, { useRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

/**
 * Boxed numeric code entry for 6-digit passcodes and 4-digit PINs.
 * One hidden TextInput drives the boxes so paste / autofill just work.
 */
export function CodeInput({
  length,
  value,
  onChange,
  secure = false,
  autoFocus = true,
  error = false,
  label,
}: {
  length: number;
  value: string;
  onChange: (next: string) => void;
  secure?: boolean;
  autoFocus?: boolean;
  error?: boolean;
  label: string;
}) {
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const digits = value.split('');

  return (
    <Pressable onPress={() => ref.current?.focus()} accessibilityLabel={label}>
      <View className="flex-row justify-center gap-2">
        {Array.from({ length }, (_, i) => {
          const filled = i < digits.length;
          const active = i === digits.length;
          return (
            <View
              key={i}
              className={cn(
                'bg-background h-14 w-12 items-center justify-center rounded-lg border',
                error
                  ? 'border-destructive'
                  : active
                  ? 'border-primary'
                  : 'border-input',
              )}
            >
              <Text className="text-primary font-mono text-headline-sm font-semibold">
                {filled ? (secure ? '•' : digits[i]) : ''}
              </Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType={secure ? 'password' : 'oneTimeCode'}
        autoComplete={secure ? 'off' : 'sms-otp'}
        maxLength={length}
        autoFocus={autoFocus}
        caretHidden
        className="absolute h-px w-px opacity-0"
        accessibilityLabel={label}
      />
    </Pressable>
  );
}
