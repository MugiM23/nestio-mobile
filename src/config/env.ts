import { Platform } from 'react-native';

/**
 * App environment config.
 *
 * Android emulators reach the host machine via 10.0.2.2, iOS simulators via
 * localhost. Replace PROD_API_URL before shipping (or move these values to
 * react-native-config / build-time env vars later).
 */
const DEV_API_URL = Platform.select({
  android: 'http://10.0.2.2:3000/api',
  default: 'http://localhost:3000/api',
});

const PROD_API_URL = 'https://api.nestio.app/api';

export const ENV = {
  API_BASE_URL: __DEV__ ? DEV_API_URL : PROD_API_URL,
  API_TIMEOUT_MS: 15_000,
  /**
   * While nestio-api has no auth endpoint yet, login is simulated locally.
   * Flip to `false` once POST /auth/login exists.
   */
  USE_MOCK_AUTH: __DEV__,
} as const;

/** Feature switches. Flip to `true` to bring a hidden feature back. */
export const FEATURES = {
  /** Insights tab, the dashboard insight card and the tagline mention. */
  AI_INSIGHTS: false,
} as const;
