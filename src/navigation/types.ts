import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/* ── Auth stack (signed-out users) ────────────────────────────────────────── */
export type AuthStackParamList = {
  Login: undefined;
};

/* ── App stack (signed-in users) ──────────────────────────────────────────── */
export type AppStackParamList = {
  Home: undefined;
};

/* ── Root: switches between the two stacks ───────────────────────────────── */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppStackParamList>;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type AppScreenProps<T extends keyof AppStackParamList> =
  NativeStackScreenProps<AppStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
