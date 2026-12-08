import { Camera, KeyRound, LogOut } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type ImagePickerResponse,
} from 'react-native-image-picker';
import { Panel } from '@/components/common/primitives';
import { ScreenHeader, ScreenLayout } from '@/components/common/ScreenLayout';
import { HouseholdAvatar } from '@/components/household/HouseholdAvatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { actions } from '@/data/db';
import { useDbState, useMe } from '@/data/hooks';
import type { AppScreenProps } from '@/navigation/types';
import { useAuth } from '@/providers/AuthProvider';
import { useHousehold } from '@/providers/HouseholdProvider';
import { FormError, InfoNote } from '@/screens/auth/AuthLayout';
import { useTheme } from '@/theme';

const PICKER_OPTIONS = {
  mediaType: 'photo',
  maxWidth: 1024,
  maxHeight: 1024,
  quality: 0.8,
} as const;

/**
 * Create a household (the creator owns it) or, with `householdId`, let the
 * owner rename it and change its photo. Also the first screen for someone
 * who belongs to no household yet.
 */
export function HouseholdFormScreen({
  navigation,
  route,
}: AppScreenProps<'HouseholdForm'>) {
  const editingId = route.params?.householdId;
  const { user, signOut } = useAuth();
  const { households: allHouseholds } = useDbState();
  const { households, switchTo } = useHousehold();
  const { id: actorId } = useMe();
  const { colors } = useTheme();
  const editing = allHouseholds.find(h => h.id === editingId);
  const onboarding = households.length === 0;

  const [name, setName] = useState(editing?.name ?? '');
  const [photoUri, setPhotoUri] = useState(editing?.photoUri);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPicked = (res: ImagePickerResponse) => {
    if (res.didCancel) {
      return;
    }
    if (res.errorCode) {
      return Alert.alert(
        'Could not get the photo',
        res.errorCode === 'camera_unavailable'
          ? 'No camera is available on this device.'
          : res.errorCode === 'permission'
          ? 'Allow Nestio to use your camera and photos in Settings.'
          : res.errorMessage ?? 'Please try again.',
      );
    }
    const uri = res.assets?.[0]?.uri;
    if (uri) {
      setPhotoUri(uri);
    }
  };

  const pickPhoto = () =>
    Alert.alert('Household photo', undefined, [
      {
        text: 'Take photo',
        onPress: () => launchCamera(PICKER_OPTIONS).then(onPicked),
      },
      {
        text: 'Choose from library',
        onPress: () =>
          launchImageLibrary({ ...PICKER_OPTIONS, selectionLimit: 1 }).then(
            onPicked,
          ),
      },
      ...(photoUri
        ? [
            {
              text: 'Remove photo',
              style: 'destructive' as const,
              onPress: () => setPhotoUri(undefined),
            },
          ]
        : []),
      { text: 'Cancel', style: 'cancel' as const },
    ]);

  const onSave = () => {
    const trimmed = name.trim();
    if (trimmed.length < 3) {
      return setError('Give your household a name of at least 3 characters.');
    }
    if (!user) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (editing) {
        actions.updateHousehold(
          editing.id,
          { name: trimmed, photoUri },
          actorId,
        );
      } else {
        const created = actions.createHousehold(user.id, {
          name: trimmed,
          photoUri,
        });
        // The new household becomes the active and default one.
        switchTo(created.id);
      }
      // While onboarding, creating the first household swaps the whole
      // stack to the app, so there is nothing to go back to.
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  return (
    <ScreenLayout
      withTabBar={false}
      header={
        <ScreenHeader
          back={!onboarding}
          title={
            editing
              ? 'Household settings'
              : onboarding
              ? `Welcome${user?.name ? `, ${user.name}` : ''}`
              : 'New household'
          }
          subtitle={
            editing
              ? 'Name and photo everyone in it sees'
              : "Create your household. You'll be its owner."
          }
        />
      }
    >
      <Panel className="items-center gap-4 py-6">
        <Pressable
          onPress={pickPhoto}
          accessibilityRole="button"
          accessibilityLabel={photoUri ? 'Change photo' : 'Add photo'}
          className="active:opacity-80"
        >
          <HouseholdAvatar
            uri={photoUri}
            name={name || 'Household'}
            size={96}
          />
          <View className="bg-primary border-card absolute -bottom-1 -right-1 h-9 w-9 items-center justify-center rounded-full border-2">
            <Icon as={Camera} size={18} className="text-primary-foreground" />
          </View>
        </Pressable>
        <Text className="text-subtle text-caption">
          {photoUri ? 'Tap to change the photo' : 'Add a photo (optional)'}
        </Text>

        <View className="w-full gap-1">
          <Text
            nativeID="household-name-label"
            className="text-subtle text-caption font-semibold"
          >
            Household name
          </Text>
          <Input
            aria-labelledby="household-name-label"
            value={name}
            onChangeText={t => {
              setName(t);
              setError(null);
            }}
            placeholder="Green Park Apartments, Flat 3B"
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={onSave}
            editable={!busy}
            maxLength={60}
            autoFocus={!editing}
          />
          <Text className="text-muted-foreground text-caption">
            Use your residential area or flat name.
          </Text>
        </View>

        <View className="w-full gap-3">
          <FormError message={error} />
          <Button onPress={onSave} disabled={busy}>
            {busy ? (
              <ActivityIndicator color={colors['primary-foreground']} />
            ) : (
              <Text>{editing ? 'Save changes' : 'Create household'}</Text>
            )}
          </Button>
        </View>
      </Panel>

      {editing ? (
        <InfoNote>
          Invite code:{' '}
          <Text className="text-primary font-mono font-semibold">
            {editing.inviteCode}
          </Text>
          . Share it with people who want to join.
        </InfoNote>
      ) : (
        <InfoNote>
          As the owner you approve new members and can appoint admins to help
          you. Your newest household opens by default; switch any time from the
          home screen.
        </InfoNote>
      )}

      {onboarding ? (
        <View className="gap-2">
          <Button
            variant="outline-primary"
            onPress={() => navigation.navigate('JoinHousehold')}
          >
            <Icon as={KeyRound} size={18} />
            <Text>Join a household with an invite code</Text>
          </Button>
          <Button variant="ghost" onPress={signOut}>
            <Icon as={LogOut} size={18} />
            <Text>Sign out</Text>
          </Button>
        </View>
      ) : null}
    </ScreenLayout>
  );
}
