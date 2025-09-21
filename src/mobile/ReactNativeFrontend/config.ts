import Constants from 'expo-constants';

const fromExtra = (Constants.expoConfig?.extra as any)?.apiUrl;
export const API_URL = String(
  fromExtra && typeof fromExtra === 'string'
    ? fromExtra
    : 'http://softeng.pmf.kg.ac.rs:11058'
).replace(/\/+$/, '');

if (__DEV__) {
  console.log('[CONFIG] API_URL =', API_URL);
}
