import * as SecureStore from 'expo-secure-store';

import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBackendUrl = (): string => {
  // Extract host IP from Expo Metro bundler if available
  const hostUri = Constants.expoConfig?.hostUri || (Constants as any).experienceUrl;
  const metroHost = hostUri ? hostUri.split(':')[0] : null;

  // On physical device connected via Expo Go / Metro bundler
  if (metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1') {
    return `http://${metroHost}:5000`;
  }

  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_URL;
  }

  // Fallbacks for simulators / emulators
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000';
  }

  return 'http://localhost:5000';
};

export const BACKEND_URL = getBackendUrl();

export async function setSecureItem(key: string, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (error) {
    console.error(`Error setting secure item for key "${key}":`, error);
  }
}

export async function getSecureItem(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error(`Error getting secure item for key "${key}":`, error);
    return null;
  }
}

export async function removeSecureItem(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error(`Error removing secure item for key "${key}":`, error);
  }
}
