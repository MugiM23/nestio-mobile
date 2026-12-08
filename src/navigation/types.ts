import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/* ── Auth stack (signed-out users) ────────────────────────────────────────── */
export type AuthStackParamList = {
  MobileLogin: undefined;
  PinLogin: { mobile: string; name?: string };
  /**
   * Enter the 6-digit passcode shared by the administrator, or — with
   * `isNew` — the one-time code shown on screen to create a household.
   */
  Activate: { mobile: string; name?: string; isNew?: boolean };
  SetPin: { mobile: string; passcode: string; name?: string };
  Register: { mobile: string };
  RequestPending: { mobile: string; name?: string };
};

/* ── Bottom tabs ──────────────────────────────────────────────────────────── */
export type TabParamList = {
  Home: undefined;
  Expenses: undefined;
  /** Placeholder for the centre "+" button; it opens AddExpense instead. */
  Add: undefined;
  Insights: undefined;
  Settle: undefined;
  /** Administrators only. */
  Admin: undefined;
};

export type AdminSectionKey =
  | 'members'
  | 'sharing-rules'
  | 'recurring'
  | 'budget'
  | 'settlement-admin'
  | 'audit';

/* ── App stack (signed-in users) ──────────────────────────────────────────── */
export type AppStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  AddExpense: undefined;
  RegistrationPasscodes: undefined;
  AdminSection: { section: AdminSectionKey };
  Profile: undefined;
  /** Create a household, or edit one (owner) when `householdId` is set. */
  HouseholdForm: { householdId?: string } | undefined;
  /** Ask to join another household with its invite code. */
  JoinHousehold: undefined;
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

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<AppStackParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
