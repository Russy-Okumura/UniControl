// src/modules/dashboard/DashboardScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from "react-native";

import {
  Text,
  Card,
  ActivityIndicator,
  Avatar,
} from "react-native-paper";

import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { DashboardStackParamList } from "../../navigation/DashboardNavigator";

import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../services/firebase";

type DashboardScreenNavigationProp = NativeStackNavigationProp<
  DashboardStackParamList,
  "DashboardMain"
>;

type Props = { navigation: DashboardScreenNavigationProp };

interface Device {
  id: string;
  name: string;
  ip: string;
  type: string;
  userId: string;
  connected?: boolean;
  createdAt?: any;
}

export default function DashboardScreen({ navigation }: Props) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  const [groups, setGroups] = useState<any[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);

  // ---------------------------------------------------
  // 🔥 Cargar dispositivos del usuario
  // ---------------------------------------------------
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const devicesRef = collection(db, "Device");
    const q = query(devicesRef, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Device[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as any),
      }));

      setDevices(list);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // ---------------------------------------------------
  // 🔥 Cargar grupos del usuario
  // ---------------------------------------------------
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const groupsRef = collection(db, "Groups");
    const q = query(groupsRef, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setGroups(list);
      setLoadingGroups(false);
    });

    return unsubscribe;
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

        {/* ========================== */}
        {/*  TÍTULO + VER MÁS          */}
        {/* ========================== */}

        <View style={styles.headerRow}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Tus Dispositivos
          </Text>

          {/* 🔥 CORREGIDO → ahora va a la pestaña Dispositivos */}
          <Text
            style={styles.seeMore}
            onPress={() => navigation.getParent()?.navigate("Dispositivos")}
          >
            Ver más →
          </Text>
        </View>

        {/* ========================== */}
        {/*       DISPOSITIVOS         */}
        {/* ========================== */}

        {loading ? (
          <ActivityIndicator size="large" color="#16E29A" style={{ marginTop: 16 }} />
        ) : devices.length === 0 ? (
          <Text style={styles.noDevices}>
            No tienes dispositivos registrados.
          </Text>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {devices.map((device) => (
              <Card
                key={device.id}
                style={styles.deviceCard}
                onPress={() =>
                  navigation.navigate("ControlDeviceScreen", { device })
                }
              >
                <Card.Title
                  title={device.name || "Sin nombre"}
                  titleStyle={{ color: "#fff" }}
                  subtitle={`IP: ${device.ip ?? "N/A"} • Tipo: ${device.type}`}
                  subtitleStyle={{ color: "#C7C7C7" }}
                  left={(props) => (
                    <Avatar.Icon
                      {...props}
                      icon="chip"
                      style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
                      color="#16E29A"
                    />
                  )}
                />
              </Card>
            ))}
          </View>
        )}

        {/* ========================== */}
        {/*      TÍTULO GRUPOS         */}
        {/* ========================== */}

        <View style={styles.groupsHeader}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Grupos
          </Text>

          <Text
            style={styles.seeMore}
            onPress={() => navigation.getParent()?.navigate("Grupos")}

          >
            Ver más →
          </Text>
        </View>

        {/* ========================== */}
        {/*         GRUPOS             */}
        {/* ========================== */}

        {loadingGroups ? (
          <ActivityIndicator size="large" color="#16E29A" style={{ marginTop: 16 }} />
        ) : groups.length === 0 ? (
          <Text style={styles.noDevices}>No tienes grupos creados.</Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
          >
            {groups.map((g) => (
              <Card
                key={g.id}
                style={styles.groupCard}
                onPress={() => navigation.navigate("GroupDetail", { group: g })}
              >
                <Card.Title
                  title={g.name}
                  titleStyle={{ color: "#fff" }}
                  subtitle={`${g.devices?.length || 0} dispositivos`}
                  subtitleStyle={{ color: "#C7C7C7" }}
                  left={(props) => (
                    <Avatar.Icon
                      {...props}
                      icon="folder"
                      size={40}
                      color="#16E29A"
                      style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
                    />
                  )}
                />
              </Card>
            ))}
          </ScrollView>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#080F18",
  },

  container: {
    flex: 1,
    backgroundColor: "#141F36",
  },

  sectionTitle: {
    fontWeight: "bold",
    color: "white",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 16,
  },

  groupsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 8,
  },

  seeMore: {
    color: "#16E29A",
    fontSize: 14,
    fontWeight: "600",
  },

  noDevices: {
    marginLeft: 16,
    color: "#C7C7C7",
    opacity: 0.6,
  },

  deviceCard: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: "#080F18",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },

  horizontalScroll: {
    paddingHorizontal: 16,
  },

  groupCard: {
    width: 220,
    marginRight: 16,
    borderRadius: 20,
    backgroundColor: "#080F18",
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
});


