import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import BootSplash from 'react-native-bootsplash';
import { useAuth } from '@/providers/AuthProvider';
import { NAV_THEME, useTheme } from '@/theme';
import { AppStack } from './AppStack';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

/**
 * Authentication flow (https://reactnavigation.org/docs/auth-flow):
 * only the stack matching the auth state is rendered, so a signed-out user
 * can never navigate into the App stack (and vice versa). Changing `status`
 * in AuthProvider is all it takes to switch.
 */
export function RootNavigator() {
  const { status } = useAuth();
  const { colorScheme, ready: themeReady } = useTheme();
  const isBooting = status === 'loading' || !themeReady;

  // Keep the native splash screen up until session + theme are restored.
  useEffect(() => {
    if (!isBooting) {
      BootSplash.hide({ fade: true });
    }
  }, [isBooting]);

  if (isBooting) {
    return null;
  }

  return (
    <NavigationContainer theme={NAV_THEME[colorScheme]}>
      <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {status === 'signedIn' ? (
          <Root.Screen name="App" component={AppStack} />
        ) : (
          <Root.Screen
            name="Auth"
            component={AuthStack}
            // Pop animation when signing out feels natural.
            options={{ animationTypeForReplace: 'pop' }}
          />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
