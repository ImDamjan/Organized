import api from './axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const checkAuth = async () => {
  try {
    const jwt = await AsyncStorage.getItem('jwt');
    if (!jwt) return false;
    
    const response = await api.get('/users/verify-login');
    return response.data?.isLoggedIn ?? false;
  } catch {
    return false;
  }
};

export const logout = async () => {
  try {
    await api.post('/users/logout');
  } finally {
    await AsyncStorage.multiRemove(['jwt', 'email', 'isPosetilac']);
  }
};