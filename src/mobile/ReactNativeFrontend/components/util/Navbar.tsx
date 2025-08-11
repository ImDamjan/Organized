import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { checkAuth } from '../../utils/authMiddleware';

const Navbar = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleNavigation = async (routeName: keyof RootStackParamList) => {
    try {
      if (routeName === 'Events') {
        navigation.navigate('Events');
        return;
      }

      const isAuthenticated = await checkAuth();
      if (!isAuthenticated) {
        Alert.alert('Potrebna prijava', 'Morate biti prijavljeni da biste pristupili ovoj stranici');
        navigation.navigate('Login');
        return;
      }

      switch(routeName)
      {
        case 'Account':
        navigation.navigate('Account');
        break;
      case 'MyEvents':
        navigation.navigate('MyEvents');
        break;
      }
      
    } catch (error) {
      console.error('Navigation error:', error);
      navigation.navigate('Login');
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.iconContainer}
        onPress={() => handleNavigation('Events')}
      >
        <Image
          source={require('../../assets/images/home.png')} 
          style={styles.icon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.iconContainer}
        onPress={() => handleNavigation('MyEvents')}
      >
        <Image
          source={require('../../assets/images/my-events.png')} 
          style={styles.icon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.iconContainer}
        onPress={() => handleNavigation('Account')}
      >
        <Image
          source={require('../../assets/images/profile.png')} 
          style={styles.icon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 80,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#aaa',
  },
  iconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 30,
    height: 30,
  }
});

export default Navbar;