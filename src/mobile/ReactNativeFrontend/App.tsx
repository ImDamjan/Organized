import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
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
import { View, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";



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

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Učitavanje fontova...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Landing"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Account" component={AccountPage} />
        <Stack.Screen name="Landing" component={LandingPage} />
        <Stack.Screen name="Register" component={RegisterPage} />
        <Stack.Screen name="Login" component={LoginPage} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordPage} />
        <Stack.Screen name="Events" component={EventsPage} />
        <Stack.Screen name="EventContent" component={EventContentPage} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordPage}></Stack.Screen>
        <Stack.Screen name="MyEvents" component={MyEventsPage}></Stack.Screen>
        <Stack.Screen name="CreateEvent" component={CreateEventPage}></Stack.Screen>
        <Stack.Screen name="EditEvent" component={EditEventPage} />
        <Stack.Screen name="ContentItemDetails" component={ContentItemDetailsPage} />
      </Stack.Navigator>
    </NavigationContainer>
    </SafeAreaProvider>
    
  );
}

export default App;
