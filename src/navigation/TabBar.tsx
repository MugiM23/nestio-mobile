import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  Handshake,
  House,
  Plus,
  ReceiptText,
  ShieldUser,
  Sparkles,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useAdminCounts, useMe } from '@/data/hooks';
import { cn } from '@/lib/utils';
import type { TabParamList } from './types';

const TABS: Record<keyof TabParamList, { label: string; icon: LucideIcon }> = {
  Home: { label: 'Home', icon: House },
  Expenses: { label: 'Expenses', icon: ReceiptText },
  Add: { label: 'Add', icon: Plus },
  Insights: { label: 'Insights', icon: Sparkles },
  Settle: { label: 'Settle', icon: Handshake },
  Admin: { label: 'Admin', icon: ShieldUser },
};

/**
 * Design's bottom navigation: equal-width tabs with a raised "+" in the
 * centre that opens Add Expense. The Admin tab (admins only) shows a red
 * badge with pending registration requests.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { isAdmin } = useMe();
  const { pendingRequests } = useAdminCounts();

  return (
    <View
      className="bg-card border-border absolute bottom-0 left-0 right-0 flex-row items-center border-t px-1 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      {state.routes.map((route, index) => {
        const name = route.name as keyof TabParamList;
        const { label, icon } = TABS[name];
        const focused = state.index === index;

        if (name === 'Add') {
          return (
            <View key={route.key} className="flex-1 items-center">
              <Pressable
                onPress={() => navigation.getParent()?.navigate('AddExpense')}
                accessibilityRole="button"
                accessibilityLabel="Add expense"
                className="bg-primary -mt-6 h-12 w-12 items-center justify-center rounded-full shadow-lg shadow-black/30 active:opacity-90"
              >
                <Icon as={Plus} size={24} className="text-primary-foreground" />
              </Pressable>
            </View>
          );
        }

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const badge = name === 'Admin' && isAdmin ? pendingRequests : 0;
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={badge ? `${label}, ${badge} pending` : label}
            className="flex-1 items-center gap-0.5 py-1"
          >
            <View>
              <Icon
                as={icon}
                size={20}
                className={focused ? 'text-primary' : 'text-muted-foreground'}
                strokeWidth={focused ? 2.5 : 2}
              />
              {badge > 0 ? (
                <View className="bg-destructive absolute -right-2.5 -top-1.5 h-4 min-w-4 items-center justify-center rounded-full px-1">
                  <Text className="text-destructive-foreground text-[10px] font-bold">
                    {badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text
              className={cn(
                'text-[11px] font-medium',
                focused ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
