# Nestio Mobile

Bare React Native (no Expo) · React Navigation · NativeWind · React Native Reusables · axios.

## Run

```bash
yarn                      # install JS deps
cd ios && pod install && cd ..
yarn start                # Metro
yarn ios                  # or: yarn android
```

## Structure

```
src/
  App.tsx                 providers + root navigator
  config/                 env.ts (API URL, mock auth flag), storage keys
  theme/                  tokens.ts ← THE place to change colours / radius
  components/ui/          Reusables components (Button, Text, Input, Card…)
  components/common/      Nestio design pieces (Panel, Pill, Avatar, DonutChart, CodeInput…)
  domain/                 pure business logic: types, money (paise), dates,
                          settlement engine, insights — unit-tested, no React
  data/                   mock DB (seed.ts, db.ts actions, hooks.ts) until nestio-api exists
  navigation/             RootNavigator (auth switch), AuthStack, AppStack (tabs + stack), TabBar
  providers/              AuthProvider (session, signIn / activate / signOut)
  services/api/           axios instance, interceptors, token storage, errors
  services/auth/          auth endpoints (mocked while ENV.USE_MOCK_AUTH)
  screens/auth/           MobileLogin, PinLogin, Activate, SetPin, Register, RequestPending
  screens/app/            Dashboard, Expenses, AddExpense, Insights, Settlement,
                          AdminHome, RegistrationPasscodes, AdminSection, Profile
```

## Theming

`src/theme/tokens.ts` holds light + dark palettes. ThemeProvider injects them as
CSS variables (NativeWind `vars()`), so `bg-primary`, `text-muted-foreground`
etc. and the React Navigation theme all read the same values. Light / dark /
system preference is persisted.

## Auth flow

RootNavigator renders **either** the Auth stack **or** the App stack based on
`AuthProvider` status (React Navigation's recommended auth flow). The native
splash (react-native-bootsplash) stays up until the session and theme are
restored. A 401 from the API signs the user out automatically.

Sign-in is **mobile number + 4-digit PIN** (no SMS OTP):

1. `MobileLogin` looks the number up → active member → `PinLogin`.
2. Awaiting activation → `Activate` (6-digit passcode from the admin) → `SetPin`.
3. Unknown number → `Register` sends a request the admin approves on
   *Registration & Passcodes*, which generates the passcode.

`ENV.USE_MOCK_AUTH` (on in dev) runs all of this against the in-memory mock
DB in `src/data` (state resets on reload). Dev logins: admin `98765 43210`,
member `98400 11111`, PIN `1234`; new member `98123 45621`, passcode `842916`.

## Settlement rules

`src/domain/settlement.ts` (tests in `__tests__/settlement.test.ts`):
mandatory costs (rent, maid) split across everyone resident that month; daily
costs split among members resident on the expense date; balances = paid −
share; transfers via greedy debt simplification. Money is integer paise.

## Splash screen

Edit `assets/logo.svg`, then regenerate:

```bash
yarn react-native-bootsplash generate assets/logo.svg --platforms=android,ios --background=071120 --logo-width=120 --assets-output=assets/bootsplash
```
