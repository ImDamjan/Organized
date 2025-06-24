import React from 'react';
import {  View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';


function Footer(){
    return(
        <View style={styles.footer}>
                <Image source={require('../../assets/group.png')} style={styles.logoFooter}></Image>
                <Text style={styles.footerText}>
                  Uspešno organizovano <Text style={styles.highlight}>1.000+</Text> događaja!
                </Text>
              </View>
    );
}

const styles = StyleSheet.create({
    footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 180,
    marginBottom: 20,
    gap: 10,
  },
  footerText: {
    fontSize: 12,
  },
  highlight: {
    color: '#B8651B',
    fontWeight: 'bold',
  },
  logoFooter:{
    width: 25,
    height: 25,
    resizeMode: 'contain',
    
  }
  
})

export default Footer;