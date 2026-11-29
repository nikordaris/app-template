import * as SecureStore from 'expo-secure-store';
import type { TokenStorage } from '@app/auth';

/**
 * expo-secure-store implementation of @app/auth's TokenStorage.
 * Phase-00 note: do not enable biometric `requireAuthentication` while the
 * app targets Expo Go (per docs/architecture/phase-01-auth-and-source-models.md).
 */
export const secureTokenStorage: TokenStorage = {
  async get(key) {
    return SecureStore.getItemAsync(key);
  },
  async set(key, value) {
    await SecureStore.setItemAsync(key, value);
  },
  async delete(key) {
    await SecureStore.deleteItemAsync(key);
  },
};
