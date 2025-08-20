import axios from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Interceptor za čuvanje JWT nakon logina
api.interceptors.response.use(async (response) => {
  if (response.config.url?.includes('/users/login') && response.headers['set-cookie']) {
    const jwtCookie = response.headers['set-cookie'].find(c => c.startsWith('jwt='));
    if (jwtCookie) {
      const jwt = jwtCookie.split(';')[0].split('=')[1];
      await AsyncStorage.setItem('jwt', jwt);
    }
  }
  return response;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor za dodavanje JWT u header
api.interceptors.request.use(async (config) => {
  const jwt = await AsyncStorage.getItem('jwt');
  if (jwt) {
    config.headers.Authorization = `Bearer ${jwt}`;
  }
  return config;
});

export default api;