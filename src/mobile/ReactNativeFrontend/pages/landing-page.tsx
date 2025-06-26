import React from 'react';
import {StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import Header from '../components/landing-page/Header';
import Main from '../components/landing-page/Main'
import Footer from '../components/landing-page/Footer';

function LandingPage()
{
    return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.container}>
    <Header></Header>
    <Main></Main>  
    <Footer></Footer>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF4EF',
    paddingHorizontal: 20,
    
  }
});

export default LandingPage;