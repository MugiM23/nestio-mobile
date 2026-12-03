import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivateScreen } from '@/screens/auth/ActivateScreen';
import { MobileLoginScreen } from '@/screens/auth/MobileLoginScreen';
import { PinLoginScreen } from '@/screens/auth/PinLoginScreen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';
import { RequestPendingScreen } from '@/screens/auth/RequestPendingScreen';
import { SetPinScreen } from '@/screens/auth/SetPinScreen';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

/**
 * Mobile number → (PIN | passcode → set PIN | registration request).
 * No SMS OTP: new members get a passcode from their administrator.
 */
export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MobileLogin" component={MobileLoginScreen} />
      <Stack.Screen name="PinLogin" component={PinLoginScreen} />
      <Stack.Screen name="Activate" component={ActivateScreen} />
      <Stack.Screen name="SetPin" component={SetPinScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="RequestPending" component={RequestPendingScreen} />
    </Stack.Navigator>
  );
}
