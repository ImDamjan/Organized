import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import api from '../api/axios';
import Header from '../components/landing-page/Header';
import LabeledInput from '../components/register-page/LabeledInput';
import PasswordInput from '../components/register-page/PasswordInput';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginPage = () => {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: '',
    lozinka: '',
  });

  const handleChange = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.email || !form.lozinka) {
      Alert.alert('Greška', 'Molimo unesite email i lozinku');
      return;
    }

    setLoading(true);

    try {
      // 1) očisti prethodni identitet (kritično za promenu naloga)
      try {
        await AsyncStorage.multiRemove(['jwt', 'email', 'isPosetilac']);
      } catch {}

      // 2) login bez lepljenja starog Bearer-a
      const response = await api.post('/users/login', {
        Email: form.email,
        Lozinka: form.lozinka,
      }, {
        headers: { 'Content-Type': 'application/json', 'X-No-Auth': '1' },
      });

      // 3) upiši novi token ako ga backend vrati (u dev-u radimo preko Bearer-a)
      const token = response?.data?.token as string | undefined;
      const isPosetilac = !!(response?.data?.isPosetilac);

      const kv: [string, string][] = [['email', form.email], ['isPosetilac', JSON.stringify(isPosetilac)]];
      if (token && token.length > 0) {
        kv.push(['jwt', token]);
        console.log('[Login] token saved length:', token.length);
      }
      await AsyncStorage.multiSet(kv);

      // 4) (tihi) sanity-check identiteta; ne menja UI
      try { await api.get('/users/me'); } catch {}

      // 5) tvoja ista navigacija
      navigation.reset({
        index: 0,
        routes: [{ name: 'Events' }],
      });
    } catch (error: any) {
      console.error('Greška pri prijavi:', error);
      let errorMessage = 'Došlo je do greške prilikom prijave';
      if (error?.response?.status === 401) errorMessage = 'Pogrešni email ili lozinka';
      Alert.alert('Greška pri prijavi', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <Header />
          <Text style={styles.heading}>Dobro došao nazad, prijavi se...</Text>

          <LabeledInput
            label="Email"
            value={form.email}
            onChangeText={(value) => handleChange('email', value)}
            keyboardType="email-address"
          />

          <PasswordInput
            label="Lozinka"
            value={form.lozinka}
            onChangeText={(value) => handleChange('lozinka', value)}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('ForgotPassword')}
            style={styles.forgotButton}
          >
            <Text style={styles.forgotText}>Zaboravio si lozinku?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Prijavi me</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Nemaš nalog?{' '}
              <Text
                style={styles.link}
                onPress={() => navigation.navigate('Register')}
              >
                Registruj se
              </Text>
            </Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    backgroundColor: '#fff',
    flex: 1,
    paddingBottom: 30,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heading: {
    textAlign: 'center',
    fontSize: 30,
    fontFamily: 'Rubik-Bold',
    letterSpacing: -1,
    marginTop: 20,
    marginBottom: 30,
    color: '#B8651B',
  },
  button: {
    backgroundColor: '#B8651B',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontFamily: 'Rubik-Medium',
    fontSize: 16,
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#555',
    fontFamily: 'Rubik-Regular',
  },
  link: {
    color: '#B8651B',
    textDecorationLine: 'underline',
    fontFamily: 'Rubik-Medium',
  },
  forgotButton: {
    alignSelf: 'center',
    marginBottom: 10,
  },
  forgotText: {
    textAlign: 'center',
    fontFamily: 'Rubik-Regular',
    color: '#555',
    fontSize: 14,
  },
});

export default LoginPage;
