// api/auth.ts
import api from './axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const checkAuth = async () => {
  // 1) probaj preko cookie-a (login put je postavio HttpOnly cookie)
  try {
    await api.get('/users/me');
    return true;
  } catch {
    // 2) fallback na Bearer token iz AsyncStorage (npr. posle registracije)
    const jwt = await AsyncStorage.getItem('jwt');
    if (!jwt) return false;
    try {
      await api.get('/users/me', { headers: { Authorization: `Bearer ${jwt}` } });
      return true;
    } catch {
      return false;
    }
  }
};

export const logout = async () => {
  await AsyncStorage.multiRemove(['jwt', 'email', 'isPosetilac']);
};
