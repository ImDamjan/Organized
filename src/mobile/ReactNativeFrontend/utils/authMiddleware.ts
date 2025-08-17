import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import axios from 'axios';

export const checkAuth = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      await clearAuthData();
      return false;
    }

    const response = await axios.get(`${API_URL}/users/verify-login`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 5000
    });

    if (!response.data?.isLoggedIn) {
      await clearAuthData();
      return false;
    }

    return true;
  } catch (error) {
    console.error('Auth check failed:', error);
    await clearAuthData();
    return false;
  }
};

export const clearAuthData = async () => {
  try {
    await AsyncStorage.multiRemove(['token', 'email', 'isPosetilac']);
  } catch (error) {
    console.error('Failed to clear auth data:', error);
  }
};

export const logout = async (navigation: any) => {
  await clearAuthData();
  navigation.reset({
    index: 0,
    routes: [{ name: 'Landing' }],
  });
};