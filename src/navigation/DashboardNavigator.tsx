// src/navigation/DashboardNavigator.tsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import DashboardScreen from "../modules/dashboard/DashboardScreen";
import AddDeviceScreen from "../modules/dashboard/AddDeviceScreen";
import EditDeviceScreen from "../modules/dashboard/EditDeviceScreen";
import GroupsScreen from "../modules/dashboard/GroupsScreen";
import DeviceDiscovery from "../modules/dashboard/DeviceDiscovery";
import ControlDeviceScreen from "../modules/dashboard/ControlDeviceScreen";
import GroupDetailScreen from "../modules/dashboard/GroupDetailScreen";


import DashboardHeader from "../components/DashboardHeader";

export type DashboardStackParamList = {
  DashboardMain: undefined;
  AddDevice: undefined;
  EditDevice: { deviceId: string };
  Groups: undefined;
  DeviceDiscovery: undefined;
  ControlDeviceScreen: { device: any };
  GroupDetail: { group: any };
};

const Stack = createNativeStackNavigator<DashboardStackParamList>();

export default function DashboardNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: "#080F18", // 🔥 Header oscuro para todo
        },
        headerTintColor: "#FFFFFF", // 🔥 Texto e íconos en blanco
        headerTitleStyle: {
          color: "#FFFFFF",
        },
      }}
    >
      <Stack.Screen
        name="DashboardMain"
        component={DashboardScreen}
        options={{
          headerRight: () => <DashboardHeader />,
          headerTitle: "",
        }}
      />

      <Stack.Screen
        name="AddDevice"
        component={AddDeviceScreen}
        options={{ title: "Agregar Dispositivo" }}
      />

      <Stack.Screen
        name="EditDevice"
        component={EditDeviceScreen}
        options={{ title: "Editar Dispositivo" }}
      />

      <Stack.Screen
        name="Groups"
        component={GroupsScreen}
        options={{ title: "Grupos" }}
      />

      <Stack.Screen
        name="DeviceDiscovery"
        component={DeviceDiscovery}
        options={{ title: "Buscar dispositivos IoT" }}
      />

      <Stack.Screen
        name="ControlDeviceScreen"
        component={ControlDeviceScreen}
        options={{ title: "Control del dispositivo" }}
      />

      <Stack.Screen
  name="GroupDetail"
  component={GroupDetailScreen}
  options={{ title: "Detalles del grupo" }}
/>

    </Stack.Navigator>
  );
}
