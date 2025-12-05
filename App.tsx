// App.tsx
import React from "react";
import { Platform, useColorScheme } from "react-native";
import * as NavigationBar from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";

import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";

import {
  PaperProvider,
  MD3LightTheme,
  MD3DarkTheme,
} from "react-native-paper";

import { SafeAreaProvider } from "react-native-safe-area-context";

import RootNavigator from "./src/navigation/RootNavigator";
import { NotificationProvider } from "./src/context/NotificationContext";

export default function App() {
  const colorScheme = useColorScheme();

  React.useEffect(() => {
    if (Platform.OS === "android") {
      NavigationBar.setBackgroundColorAsync("transparent");
      NavigationBar.setVisibilityAsync("visible");
      NavigationBar.setBehaviorAsync("inset-swipe");
      NavigationBar.setButtonStyleAsync(
        colorScheme === "dark" ? "light" : "dark"
      );
    }
  }, [colorScheme]);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={colorScheme === "dark" ? MD3DarkTheme : MD3LightTheme}>
        <NotificationProvider>
          <StatusBar
            style={colorScheme === "dark" ? "light" : "dark"}
            backgroundColor="transparent"
            translucent
          />

          <NavigationContainer
            theme={colorScheme === "dark" ? DarkTheme : DefaultTheme}
          >
            <RootNavigator />
          </NavigationContainer>
        </NotificationProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
