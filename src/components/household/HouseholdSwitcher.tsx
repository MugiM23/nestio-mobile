import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Check, KeyRound, Plus } from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Divider, IconCircle, Pill, Row } from '@/components/common/primitives';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ROLE_LABEL } from '@/data/hooks';
import type { AppStackParamList } from '@/navigation/types';
import { useHousehold } from '@/providers/HouseholdProvider';
import { HouseholdAvatar } from './HouseholdAvatar';

/**
 * Bottom sheet listing the user's households. Picking one switches the whole
 * app to it and makes it the default for next sign-in.
 */
export function HouseholdSwitcher({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const insets = useSafeAreaInsets();
  const { active, households, switchTo } = useHousehold();

  const go = (screen: 'HouseholdForm' | 'JoinHousehold') => {
    onClose();
    navigation.navigate(screen);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50"
        onPress={onClose}
        accessibilityLabel="Close household switcher"
      />
      <View
        className="bg-card border-border gap-2 rounded-t-3xl border-t pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="bg-border h-1 w-10 self-center rounded-full" />
        <Text role="heading" className="text-title-lg px-4 pt-2 font-semibold">
          Your households
        </Text>
        <View>
          {households.map(({ household: h, role }) => {
            const selected = h.id === active?.id;
            return (
              <Row
                key={h.id}
                onPress={() => {
                  switchTo(h.id);
                  onClose();
                }}
                leading={
                  <HouseholdAvatar uri={h.photoUri} name={h.name} size={40} />
                }
                title={h.name}
                subtitle={selected ? 'Current • opens by default' : undefined}
                trailing={
                  <View className="flex-row items-center gap-2">
                    <Pill tone={role === 'member' ? 'neutral' : 'chip'}>
                      {ROLE_LABEL[role]}
                    </Pill>
                    {selected ? (
                      <Icon as={Check} size={20} className="text-primary" />
                    ) : null}
                  </View>
                }
              />
            );
          })}
        </View>
        <Divider />
        <Row
          onPress={() => go('HouseholdForm')}
          leading={<IconCircle icon={Plus} size={40} />}
          title="Create a new household"
          subtitle="You'll be its owner"
        />
        <Row
          onPress={() => go('JoinHousehold')}
          leading={<IconCircle icon={KeyRound} size={40} />}
          title="Join with an invite code"
          subtitle="Ask a household's admin for its code"
        />
      </View>
    </Modal>
  );
}
