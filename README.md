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
  navigation/             RootNavigator (auth switch), AuthStack, AppStack, types
  providers/              AuthProvider (session, signIn/signOut)
  services/api/           axios instance, interceptors, token storage, errors
  services/auth/          auth endpoints
  screens/auth|app/       Login, Home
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

`ENV.USE_MOCK_AUTH` (on in dev) fakes login until `nestio-api` exposes
`POST /auth/login` → `{ accessToken, user }`.

## Splash screen

Edit `assets/logo.svg`, then regenerate:

```bash
yarn react-native-bootsplash generate assets/logo.svg --platforms=android,ios --background=5048E5 --logo-width=120 --assets-output=assets/bootsplash
```
