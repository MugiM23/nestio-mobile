export const STORAGE_KEYS = {
  accessToken: '@nestio/access-token',
  user: '@nestio/user',
  themePreference: '@nestio/theme-preference',
  /** Suffixed with the account id: the last household that account picked. */
  defaultHousehold: '@nestio/default-household',
} as const;
