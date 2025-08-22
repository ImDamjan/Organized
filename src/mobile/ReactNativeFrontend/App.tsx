import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator, Alert } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import api from "./api/axios";
import LandingPage from "./pages/landing-page";
import RegisterPage from "./pages/register-page";
import LoginPage from "./pages/login-page";
import EventsPage from "./pages/events-page";
import AccountPage from "./pages/account-page";
import MyEventsPage from "./pages/my-events-page";
import CreateEventPage from "./pages/create-event-page";
import EditEventPage from "./pages/edit-event-page";
import EventContentPage from "./pages/event-content-page";
import { RootStackParamList } from "./navigation/types";
import ResetPasswordPage from "./pages/reset-password-page";
import ForgotPasswordPage from "./pages/forgot-password-page";
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({
    "Rubik-Bold": require("./assets/fonts/RUBIK-BOLD.ttf"),
    "Rubik-Regular": require("./assets/fonts/RUBIK-REGULAR.ttf"),
    "Rubik": require("./assets/fonts/RUBIK-REGULAR.ttf"),
  "Rubik-Light": require("./assets/fonts/RUBIK-LIGHT.ttf"),
  "Rubik-Medium": require("./assets/fonts/RUBIK-MEDIUM.ttf"),
  "Rubik-Semibold": require("./assets/fonts/RUBIK-SEMIBOLD.ttf"),
  "Rubik-Black": require("./assets/fonts/RUBIK-BLACK.ttf"),
  "Rubik-ExtraBold": require("./assets/fonts/RUBIK-EXTRABOLD.ttf"),
  "Rubik-LightItalic": require("./assets/fonts/RUBIK-LIGHTITALIC.ttf"),
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await api.get("/users/verify-login");
      } catch {
        await AsyncStorage.clear();
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  if (!fontsLoaded || isLoading) {
    return <ActivityIndicator size="large" color="#B8651B" />;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Landing" component={LandingPage} />
          <Stack.Screen name="Login" component={LoginPage} />
          <Stack.Screen name="Register" component={RegisterPage} />
          <Stack.Screen name="Events" component={EventsPage} />
          <Stack.Screen name="Account" component={AccountPage} />
           <Stack.Screen name="MyEvents" component={MyEventsPage} />
           <Stack.Screen name="CreateEvent" component={CreateEventPage} />
           <Stack.Screen name="EditEvent" component={EditEventPage} />
           <Stack.Screen name="EventContent" component={EventContentPage}  />
           <Stack.Screen name="ResetPassword" component={ResetPasswordPage}  />
           <Stack.Screen name="ForgotPassword" component={ForgotPasswordPage}  />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}