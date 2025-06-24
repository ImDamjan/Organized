import React from 'react';
import {  View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

function Main(){

    return(
        <View style={styles.hero}>
        <Text style={styles.title}>Lorem ipsum dolor sit amet, consectetur adipiscing elit</Text>
        

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Započni</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Saznaj više →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );

    

}

const styles = StyleSheet.create({
    hero: {
    alignItems: 'center',
    marginTop: 150,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 40,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryButton: {
    alignItems: 'center',
    width:145,
    backgroundColor: '#B8651B',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 5,
    
  },
  primaryButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    width:145,
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 5,
    
  },
  secondaryButtonText: {
    fontSize:14,
    color: '#000',
    fontWeight: '600',
  }
})

export default Main;