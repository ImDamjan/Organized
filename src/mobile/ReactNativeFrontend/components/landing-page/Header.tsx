import React from 'react';
import {  View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

function Header(){
    return(
        <View style={styles.header}>
                <Image source={require('../../assets/app-logo.png')} style={styles.logoApp}></Image>
                <Text style={styles.logo}>ORGANIZED</Text>
                
        </View>
    );

    
}

const styles = StyleSheet.create({
    header: {
    marginTop: 20,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  logo: {
    fontWeight: 'bold',
    fontSize: 24,
    color: '#333333',
  },
  logoApp:
  {
    display:'flex',
    width: 80,
    height: 60,
    marginTop: 20,
    marginBottom: -10
  }
})



export default Header;