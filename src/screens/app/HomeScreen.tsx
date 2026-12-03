import { LogOut } from 'lucide-react-native';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import type { AppScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme';

export function HomeScreen(_props: AppScreenProps<'Home'>) {
  const { user, signOut } = useAuth();
  const { preference, setPreference } = useTheme();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-6 p-6"
      className="bg-background"
    >
      <View className="gap-1">
        <Text variant="h3">Hi, {user?.name ?? 'there'} 👋</Text>
        <Text variant="muted">{user?.email}</Text>
      </View>

      <Card>
        <CardHeader>
          <CardTitle>Your nest</CardTitle>
          <CardDescription>
            You're signed in. This is the App stack — the Auth stack is no
            longer mounted.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Colours come from src/theme/tokens.ts</CardDescription>
        </CardHeader>
        <CardContent className="flex-row gap-2">
          {(['light', 'dark', 'system'] as const).map(option => (
            <Button
              key={option}
              size="sm"
              variant={preference === option ? 'default' : 'outline'}
              className="flex-1"
              onPress={() => setPreference(option)}
            >
              <Text className="capitalize">{option}</Text>
            </Button>
          ))}
        </CardContent>
      </Card>

      <Separator />

      <Button variant="destructive" onPress={signOut}>
        <Icon as={LogOut} size={18} />
        <Text>Sign out</Text>
      </Button>
    </ScrollView>
  );
}
