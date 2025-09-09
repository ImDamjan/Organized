import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BASE_HEIGHT = 84; // osnovna visina bara bez safe area dna

const Navbar = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const handleNavigation = (routeName: 'Events' | 'MyEvents' | 'Account') => {
    navigation.navigate(routeName);
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom,
          height: BASE_HEIGHT + insets.bottom,
        },
      ]}
    >
      {/* Početna */}
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={() => handleNavigation('Events')}
        accessibilityRole="button"
        accessibilityLabel="Početna"
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Image
          source={require('../../assets/images/home.png')}
          style={styles.icon}
          resizeMode="contain"
        />
        <Text style={styles.label}>Početna</Text>
      </TouchableOpacity>

      {/* Moji događaji */}
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={() => handleNavigation('MyEvents')}
        accessibilityRole="button"
        accessibilityLabel="Moji događaji"
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Image
          source={require('../../assets/images/my-events.png')}
          style={styles.iconMid}
          resizeMode="contain"
        />
        <Text style={styles.label}>Moji događaji</Text>
      </TouchableOpacity>

      {/* Profil */}
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={() => handleNavigation('Account')}
        accessibilityRole="button"
        accessibilityLabel="Profil"
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Image
          source={require('../../assets/images/profile.png')}
          style={styles.icon}
          resizeMode="contain"
        />
        <Text style={styles.label}>Profil</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    // height se dodaje dinamčki (BASE_HEIGHT + insets.bottom)
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  iconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  icon: { width: 28, height: 28 },
  iconMid: { width: 34, height: 34 },
  label: {
    fontSize: 11,
    color: '#333',
    fontFamily: 'Rubik',
  },
});

export default Navbar;
