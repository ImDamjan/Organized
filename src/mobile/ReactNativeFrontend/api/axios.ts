import axios, { AxiosError } from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeviceEventEmitter } from 'react-native';
import { logout } from './auth';

const isLocalHost = (u?: string) =>
  !!u && /^(https?:\/\/)?(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+)\b/i.test(u);

// rute gde NIKAD ne lepimo Authorization i dozvoljavamo HTTP fallback bez uslova
const isAuthless = (url?: string) => {
  if (!url) return false;
  const p = url.toLowerCase();
  return (
    p.startsWith('/users/login') ||
    p.startsWith('/users/register') ||
    p.startsWith('/users/verify-login') ||
    p.startsWith('/users/send-reset') ||
    p.startsWith('/users/reset-password')
  );
};

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.request.use(async (config) => {
  const url = (config.baseURL || '') + (config.url || '');
  const skipByHeader = (config.headers as any)?.['X-No-Auth'] === '1';

  // ➜ NE lepi Bearer ako je authless ruta ili je eksplicitno traženo da se preskoči
  if (!isAuthless(config.url || '') && !skipByHeader) {
    const jwt = await AsyncStorage.getItem('jwt');
    if (jwt) {
      config.headers = config.headers || {};
      if (!('Authorization' in (config.headers as any))) {
        (config.headers as any).Authorization = `Bearer ${jwt}`;
      }
    }
  }

  const usingBearer = !!(config.headers as any)?.Authorization;
  console.log('[AXIOS][REQ]', (config.method || 'get').toUpperCase(), url, usingBearer ? 'Auth: Bearer' : 'Auth: (cookie/none)');
  return config;
});

api.interceptors.response.use(
  (response) => {
    const url = (response.config.baseURL || '') + (response.config.url || '');
    console.log('[AXIOS][RES]', (response.config.method || 'get').toUpperCase(), url, '->', response.status);
    return response;
  },
  async (error: AxiosError) => {
    const cfg = error.config;
    const fullUrl = (cfg?.baseURL || '') + (cfg?.url || '');
    console.log('[AXIOS][ERR]', (cfg?.method || 'get').toUpperCase(), fullUrl, '->', error.message);

    const status = error?.response?.status;

    // Ako je token istekao/nevažeći → globalni logout + signal App-u da resetuje na Login
    if ((status === 401 || status === 403) && cfg && !isAuthless(cfg.url || '')) {
      try {
        console.log('[AXIOS] Token expired/invalid → force logout');
        await logout(false); // ne zovemo server, samo očisti lokalno
      } finally {
        DeviceEventEmitter.emit('forceLogout');
      }
    }

    const isNetErr = error.message === 'Network Error' || (error as any)?.code === 'ERR_NETWORK';
    const localHttps =
      cfg && typeof cfg.url === 'string' && (cfg.baseURL || '').startsWith('https://') && isLocalHost(cfg.baseURL);

    if (isNetErr && localHttps && cfg) {
      const httpBase = (cfg.baseURL as string).replace(/^https:\/\//i, 'http://');

      // ➜ authless rute uvek smeju na HTTP fallback (login/register/verify)
      // ➜ ako imamo JWT, sme i bilo koja ruta (koristimo Bearer)
      const haveJwt = !!(await AsyncStorage.getItem('jwt'));
      const allow = isAuthless(cfg.url || '') || haveJwt;

      if (allow) {
        try {
          const retry = await axios.request({ ...cfg, baseURL: httpBase, withCredentials: true });
          console.log('[AXIOS][FALLBACK] retry over HTTP ->', (retry.config.baseURL || '') + (retry.config.url || ''));
          return retry;
        } catch (e) {
          return Promise.reject(e);
        }
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Pomoćni helper: sinkronizuje Authorization header sa AsyncStorage-om.
 * Možeš ga pozvati nakon logina ili pri bootstrapu aplikacije.
 */
export async function setAuthHeaderFromStorage() {
  const jwt = await AsyncStorage.getItem('jwt');
  if (jwt) {
    (api.defaults.headers.common as any).Authorization = `Bearer ${jwt}`;
  } else {
    delete (api.defaults.headers.common as any).Authorization;
  }
}

export default api;
