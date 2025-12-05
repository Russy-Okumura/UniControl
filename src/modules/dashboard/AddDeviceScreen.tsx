// src/modules/dashboard/AddDeviceScreen.tsx

import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import {
  Text,
  TextInput,
  Button,
  Card,
  ActivityIndicator,
  FAB,
  Portal,
  Modal,
  Avatar,
} from "react-native-paper";

import { auth, db } from "../../services/firebase";
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from "firebase/firestore";

export default function AddDeviceScreen({ navigation }: any) {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Formulario
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [ip, setIp] = useState("");
  const [type, setType] = useState("");
  const [saving, setSaving] = useState(false);

  // -------------------------
  // Cargar dispositivos guardados
  // -------------------------
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const ref = collection(db, "Device");
    const q = query(ref, where("userId", "==", user.uid));

    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setDevices(list);
      setLoading(false);
    });

    return unsub;
  }, []);

  // -------------------------
  // Guardar dispositivo
  // -------------------------
  const handleAdd = async () => {
    if (!name.trim() || !ip.trim() || !type.trim()) {
      alert("Completa todos los campos");
      return;
    }

    try {
      setSaving(true);
      const user = auth.currentUser;

      await addDoc(collection(db, "Device"), {
        name: name.trim(),
        ip: ip.trim(),
        type: type.trim(),
        userId: user?.uid,
        createdAt: serverTimestamp(),
      });

      // Limpiar
      setName("");
      setIp("");
      setType("");
      setShowModal(false);
    } catch (e) {
      alert("Error al guardar el dispositivo");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Tus dispositivos</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#16E29A" />
        ) : devices.length === 0 ? (
          <Text style={styles.noDevices}>No tienes dispositivos registrados.</Text>
        ) : (
          devices.map((device) => (
            <Card key={device.id} style={styles.card}>
              <Card.Title
                title={device.name}
                subtitle={`IP: ${device.ip}   •   Tipo: ${device.type}`}
                titleStyle={{ color: "#fff" }}
                subtitleStyle={{ color: "#C7C7C7" }}
                left={() => (
                  <Avatar.Icon
                    icon="chip"
                    size={40}
                    color="#16E29A"
                    style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
                  />
                )}
              />
            </Card>
          ))
        )}
      </ScrollView>

      {/* ---------------- MODAL CON FORMULARIO ---------------- */}
      <Portal>
        <Modal
          visible={showModal}
          onDismiss={() => setShowModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Agregar nuevo dispositivo</Text>

          <TextInput
            label="Nombre del dispositivo"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="IP del dispositivo"
            value={ip}
            onChangeText={setIp}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
          />

          <TextInput
            label="Tipo (tv, laptop, consola...)"
            value={type}
            onChangeText={setType}
            mode="outlined"
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleAdd}
            loading={saving}
            buttonColor="#16E29A"
            textColor="#0A1A2F"
          >
            Registrar dispositivo
          </Button>
        </Modal>
      </Portal>

      {/* FAB para agregar */}
      <FAB
        icon="plus"
        style={styles.fab}
        color="#0A1A2F"
        onPress={() => setShowModal(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#141F36",
    padding: 16,
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },

  noDevices: {
    color: "#C7C7C7",
  },

  card: {
    backgroundColor: "#0A121A",
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },

  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#16E29A",
  },

  modal: {
    backgroundColor: "#0A121A",
    padding: 20,
    margin: 20,
    borderRadius: 16,
  },

  modalTitle: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 12,
  },

  input: {
    marginBottom: 16,
  },
});
