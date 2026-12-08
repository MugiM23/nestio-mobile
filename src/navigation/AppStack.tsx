import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { FEATURES } from '@/config/env';
import { useMe } from '@/data/hooks';
import { HouseholdProvider, useHousehold } from '@/providers/HouseholdProvider';
import { AddExpenseScreen } from '@/screens/app/AddExpenseScreen';
import { AdminHomeScreen } from '@/screens/app/AdminHomeScreen';
import { AdminSectionScreen } from '@/screens/app/AdminSectionScreen';
import { DashboardScreen } from '@/screens/app/DashboardScreen';
import { ExpensesScreen } from '@/screens/app/ExpensesScreen';
import { HouseholdFormScreen } from '@/screens/app/HouseholdFormScreen';
import { InsightsScreen } from '@/screens/app/InsightsScreen';
import { JoinHouseholdScreen } from '@/screens/app/JoinHouseholdScreen';
import { ProfileScreen } from '@/screens/app/ProfileScreen';
import { RegistrationPasscodesScreen } from '@/screens/app/RegistrationPasscodesScreen';
import { SettlementScreen } from '@/screens/app/SettlementScreen';
import { TabBar } from './TabBar';
import type { AppStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<AppStackParamList>();

/** Never rendered: the centre "+" button opens AddExpense instead. */
const AddPlaceholder = () => null;
const renderTabBar = (props: React.ComponentProps<typeof TabBar>) => (
  <TabBar {...props} />
);

function Tabs() {
  const { isAdmin } = useMe();
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Expenses" component={ExpensesScreen} />
      <Tab.Screen name="Add" component={AddPlaceholder} />
      {FEATURES.AI_INSIGHTS ? (
        <Tab.Screen name="Insights" component={InsightsScreen} />
      ) : null}
      <Tab.Screen name="Settle" component={SettlementScreen} />
      {isAdmin ? <Tab.Screen name="Admin" component={AdminHomeScreen} /> : null}
    </Tab.Navigator>
  );
}

export function AppStack() {
  return (
    <HouseholdProvider>
      <AppScreens />
    </HouseholdProvider>
  );
}

/**
 * Someone in no household (just signed up, or removed everywhere) only sees
 * create / join. As soon as a household becomes active the app appears.
 */
function AppScreens() {
  const { ready, active } = useHousehold();
  if (!ready) {
    return null;
  }
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {active ? (
        <>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen
            name="AddExpense"
            component={AddExpenseScreen}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="RegistrationPasscodes"
            component={RegistrationPasscodesScreen}
          />
          <Stack.Screen name="AdminSection" component={AdminSectionScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
        </>
      ) : null}
      {/* New key when the first household appears: drops the onboarding
          routes so the app opens on Tabs instead of the form. */}
      <Stack.Group navigationKey={active ? 'app' : 'onboarding'}>
        <Stack.Screen name="HouseholdForm" component={HouseholdFormScreen} />
        <Stack.Screen name="JoinHousehold" component={JoinHouseholdScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
