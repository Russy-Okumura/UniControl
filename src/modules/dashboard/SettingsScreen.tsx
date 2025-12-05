// src/modules/dashboard/SettingsScreen.tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Text, Avatar, Divider, Card } from "react-native-paper";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../services/firebase";

export default function SettingsScreen({ navigation }: any) {
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Detectar usuario activo
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserName(user.displayName || "Usuario");
        setUserEmail(user.email || "Sin correo");
      } else {
        setUserName(null);
        setUserEmail(null);
      }
    });

    return unsubscribe;
  }, []);

  // Cerrar sesión
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigation.replace("Auth");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      Alert.alert("Error", "No se pudo cerrar la sesión.");
    }
  };

  return (
    <View style={styles.container}>
      {/* Tarjeta del perfil */}
      <Card style={styles.profileCard}>
        <Card.Content style={{ alignItems: "center" }}>
          <Avatar.Icon 
            size={90} 
            icon="account" 
            style={{ backgroundColor: "#16E29A" }} 
            color="#0A1A2F"
          />

          <Text style={styles.userName}>
            {userName || "Usuario"}
          </Text>

          <Text style={styles.userEmail}>
            {userEmail}
          </Text>
        </Card.Content>
      </Card>

      <View style={{ marginTop: 20 }}>
        <Text style={styles.sectionTitle}>Cuenta</Text>

        {/* Cerrar sesión */}
        <Card 
          style={[styles.optionCard, { borderColor: "#FF4D4D" }]}
          onPress={handleSignOut}
        >
          <View style={styles.optionRow}>
            <Text style={[styles.optionText, { color: "#FF4D4D" }]}>
              Cerrar sesión
            </Text>

            <Avatar.Icon 
              size={36} 
              icon="logout" 
              style={[styles.optionIcon, { backgroundColor: "rgba(255,0,0,0.15)" }]}
              color="#FF4D4D"
            />
          </View>
        </Card>

        <Divider style={styles.divider} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080F18",
    padding: 16,
  },

  // Tarjeta del perfil
  profileCard: {
    backgroundColor: "#0D1622",
    paddingVertical: 20,
    borderRadius: 20,
  },
  userName: {
    marginTop: 10,
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
  },
  userEmail: {
    marginTop: 4,
    fontSize: 14,
    color: "#8EA4C0",
  },

  // Títulos de secciones
  sectionTitle: {
    color: "#8EA4C0",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 10,
    fontWeight: "600",
  },

  // Tarjetas de opciones
  optionCard: {
    backgroundColor: "#0D1622",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: {
    color: "#fff",
    fontSize: 16,
  },
  optionIcon: {
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  divider: {
    marginTop: 14,
    marginBottom: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
});

