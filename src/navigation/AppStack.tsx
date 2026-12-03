import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { HomeScreen } from '@/screens/app/HomeScreen';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

const renderHeaderRight = () => <ThemeToggle />;

export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Nestio',
          headerLargeTitle: true,
          headerRight: renderHeaderRight,
        }}
      />
    </Stack.Navigator>
  );
}
