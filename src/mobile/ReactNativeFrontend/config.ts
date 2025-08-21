import Constants from 'expo-constants';

const fromExtra = (Constants.expoConfig?.extra as any)?.apiUrl;
export const API_URL = String(
  fromExtra && typeof fromExtra === 'string'
    ? fromExtra
    : 'http://192.168.0.157:5081'
).replace(/\/+$/, '');

if (__DEV__) {
  console.log('[CONFIG] API_URL =', API_URL);
}
