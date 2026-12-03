import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/config/storage-keys';

/**
 * Access-token persistence with an in-memory cache so the axios request
 * interceptor doesn't hit AsyncStorage on every call.
 *
 * NOTE: AsyncStorage is not encrypted. Before production, swap the storage
 * calls below for react-native-keychain (iOS Keychain / Android Keystore).
 */
let cachedToken: string | null = null;

export const tokenStorage = {
  async load(): Promise<string | null> {
    cachedToken = await AsyncStorage.getItem(STORAGE_KEYS.accessToken);
    return cachedToken;
  },
  get(): string | null {
    return cachedToken;
  },
  async set(token: string): Promise<void> {
    cachedToken = token;
    await AsyncStorage.setItem(STORAGE_KEYS.accessToken, token);
  },
  async clear(): Promise<void> {
    cachedToken = null;
    await AsyncStorage.removeItem(STORAGE_KEYS.accessToken);
  },
};
