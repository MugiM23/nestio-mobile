import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useMe } from '@/data/hooks';
import { AddExpenseScreen } from '@/screens/app/AddExpenseScreen';
import { AdminHomeScreen } from '@/screens/app/AdminHomeScreen';
import { AdminSectionScreen } from '@/screens/app/AdminSectionScreen';
import { DashboardScreen } from '@/screens/app/DashboardScreen';
import { ExpensesScreen } from '@/screens/app/ExpensesScreen';
import { InsightsScreen } from '@/screens/app/InsightsScreen';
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
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Settle" component={SettlementScreen} />
      {isAdmin ? <Tab.Screen name="Admin" component={AdminHomeScreen} /> : null}
    </Tab.Navigator>
  );
}

export function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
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
    </Stack.Navigator>
  );
}
