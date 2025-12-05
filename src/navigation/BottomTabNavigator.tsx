// src/modules/navigation/BottomTabNavigator.tsx
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Icon } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// PANTALLAS
import DashboardNavigator from "../navigation/DashboardNavigator";
import AddDeviceScreen from "../modules/dashboard/AddDeviceScreen";
import GroupsScreen from "../modules/dashboard/GroupsScreen";
import SettingsScreen from "../modules/dashboard/SettingsScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  const insets = useSafeAreaInsets(); // ← 🔥 SE AGREGA ESTO

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        // ===========================
        // 🔥 COLORES DE LOS ICONOS
        // ===========================
        tabBarActiveTintColor: "#16E29A",
        tabBarInactiveTintColor: "#8EA4C0",

        // ===========================
        // 🔥 ESTILOS DEL TAB BAR
        // ===========================
        tabBarStyle: {
          backgroundColor: "#0A121A",
          borderTopWidth: 0,

          // 🔥 Ajuste automático según el teléfono
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 6,
        },

        tabBarShowLabel: true,

        // ===========================
        // 🔥 ICONOS DINÁMICOS
        // ===========================
        tabBarIcon: ({ color, size }) => {
          let iconName: string = "";

          switch (route.name) {
            case "Inicio":
              iconName = "home";
              break;
            case "Dispositivos":
              iconName = "devices";
              break;
            case "Grupos":
              iconName = "account-group";
              break;
            case "Ajustes":
              iconName = "cog";
              break;
          }

          return <Icon source={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={DashboardNavigator} />
      <Tab.Screen name="Dispositivos" component={AddDeviceScreen} />
      <Tab.Screen name="Grupos" component={GroupsScreen} />
      <Tab.Screen name="Ajustes" component={SettingsScreen} />
    </Tab.Navigator>
  );
}


