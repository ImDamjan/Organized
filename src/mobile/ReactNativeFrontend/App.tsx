import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator, Alert } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { checkAuth, clearAuthData } from "./utils/authMiddleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import svih stranica
import LandingPage from "./pages/landing-page";
import RegisterPage from "./pages/register-page";
import LoginPage from "./pages/login-page";
import ForgotPasswordPage from "./pages/forgot-password-page";
import EventsPage from "./pages/events-page";
import EventContentPage from "./pages/event-content-page";
import ResetPasswordPage from "./pages/reset-password-page";
import AccountPage from "./pages/account-page";
import MyEventsPage from "./pages/my-events-page";
import CreateEventPage from "./pages/create-event-page";
import EditEventPage from "./pages/edit-event-page";
import ContentItemDetailsPage from "./pages/content-item-details-page";
import { RootStackParamList } from "./navigation/types";
import { useFonts } from "expo-font";

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  const [fontsLoaded] = useFonts({
    "Rubik-Black": require("./assets/fonts/RUBIK-BLACK.ttf"),
    "Rubik-Extrabold": require("./assets/fonts/RUBIK-EXTRABOLD.ttf"),
    "Rubik-Italic": require("./assets/fonts/RUBIK-ITALIC-VARIABLEFONT_WGHT.ttf"),
    "Rubik-Medium": require("./assets/fonts/RUBIK-MEDIUM.ttf"),
    "Rubik-Semibold": require("./assets/fonts/RUBIK-SEMIBOLD.ttf"),
    "Rubik": require("./assets/fonts/RUBIK-REGULAR.ttf"),
    "Rubik-Bold": require("./assets/fonts/RUBIK-BOLD.ttf"),
    "Rubik-Light": require("./assets/fonts/RUBIK-LIGHT.ttf"),
    "Rubik-Lightitalic": require("./assets/fonts/RUBIK-LIGHTITALIC.ttf")
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // PRIVREMENO REŠENJE: Brišemo token pri svakom pokretanju aplikacije
        await AsyncStorage.removeItem('token');
        console.log('Token obrisan pri pokretanju (privremena mera)');

        // Provera da li postoji validan token
        const tokenExists = await AsyncStorage.getItem('token');
        if (tokenExists) {
          const isValid = await checkAuth();
          if (!isValid) {
            await clearAuthData();
          }
        }
      } catch (error) {
        console.error('Greška pri inicijalnoj proveri autentifikacije:', error);
        await clearAuthData();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  if (!fontsLoaded || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#B8651B" />
      </View>
    );
  }

  const protectedRoutes: {
    name: keyof RootStackParamList;
    component: React.ComponentType<any>;
  }[] = [
    { name: "Account", component: AccountPage },
    { name: "MyEvents", component: MyEventsPage },
    { name: "CreateEvent", component: CreateEventPage },
    { name: "EditEvent", component: EditEventPage },
    { name: "ContentItemDetails", component: ContentItemDetailsPage },
  ];

  const handleProtectedRouteFocus = async (navigation: any) => {
    try {
      const isAuthenticated = await checkAuth();
      if (!isAuthenticated) {
        await clearAuthData();
        Alert.alert(
          'Sesija je istekla',
          'Molimo vas da se ponovo prijavite',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } catch (error) {
      console.error('Greška pri proveri autentifikacije:', error);
      await clearAuthData();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Landing"
          screenOptions={{ headerShown: false }}
        >
          {/* Javne rute */}
          <Stack.Screen name="Landing" component={LandingPage} />
          <Stack.Screen name="Register" component={RegisterPage} />
          <Stack.Screen name="Login" component={LoginPage} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordPage} />
          
          {/* Delimično zaštićena ruta */}
          <Stack.Screen 
            name="Events" 
            component={EventsPage}
            listeners={({ navigation }) => ({
              focus: () => handleProtectedRouteFocus(navigation)
            })}
          />
          
          <Stack.Screen name="EventContent" component={EventContentPage} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordPage} />
          
          {/* Zaštićene rute */}
          {protectedRoutes.map((route) => (
            <Stack.Screen
              key={route.name}
              name={route.name}
              component={route.component}
              listeners={({ navigation }) => ({
                focus: () => handleProtectedRouteFocus(navigation)
              })}
            />
          ))}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;