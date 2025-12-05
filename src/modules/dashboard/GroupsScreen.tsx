// src/modules/dashboard/GroupsScreen.tsx
import React, { useState, useEffect } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import {
  Text,
  Card,
  Avatar,
  FAB,
  Portal,
  Modal,
  TextInput,
  Button,
  ActivityIndicator,
  Checkbox,
} from "react-native-paper";

import { auth, db } from "../../services/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

export default function GroupsScreen({ navigation }: any) {
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [showModal, setShowModal] = useState(false);

  // Formulario
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // Dispositivos del usuario
  const [devices, setDevices] = useState<any[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);

  // ----------------------------------
  // Cargar grupos desde Firestore
  // ----------------------------------
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const ref = collection(db, "Groups");
    const q = query(ref, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setGroups(list);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // ----------------------------------
  // Cargar dispositivos del usuario
  // ----------------------------------
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const ref = collection(db, "Device");
    const q = query(ref, where("userId", "==", user.uid));

    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setDevices(list);
      setLoadingDevices(false);
    });

    return unsub;
  }, []);

  // ----------------------------------
  // Seleccionar/deseleccionar dispositivos
  // ----------------------------------
  const toggleDevice = (id: string) => {
    if (selectedDevices.includes(id)) {
      setSelectedDevices(selectedDevices.filter((d) => d !== id));
    } else {
      setSelectedDevices([...selectedDevices, id]);
    }
  };

  // ----------------------------------
  // Crear grupo
  // ----------------------------------
  const handleCreateGroup = async () => {
    if (!name.trim()) {
      alert("El nombre es obligatorio");
      return;
    }

    try {
      setSaving(true);

      await addDoc(collection(db, "Groups"), {
        name: name.trim(),
        description: description.trim(),
        devices: selectedDevices,   // ⭐ DISPOSITIVOS SELECCIONADOS
        userId: auth.currentUser?.uid,
        createdAt: serverTimestamp(),
      });

      // Reiniciar formulario
      setName("");
      setDescription("");
      setSelectedDevices([]);
      setShowModal(false);

    } catch {
      alert("Error al crear grupo");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Grupos agregados</Text>

        {loading ? (
          <ActivityIndicator color="#16E29A" size="large" />
        ) : groups.length === 0 ? (
          <Text style={styles.noGroups}>Aún no tienes grupos.</Text>
        ) : (
          groups.map((g) => (
            <Card
              key={g.id}
              style={styles.card}
              onPress={() => navigation.navigate("GroupDetail", { group: g })}
            >
              <Card.Title
                title={g.name}
                subtitle={g.description || "Sin descripción"}
                titleStyle={{ color: "#fff" }}
                subtitleStyle={{ color: "#C7C7C7" }}
                left={() => (
                  <Avatar.Icon
                    icon="folder"
                    size={40}
                    color="#16E29A"
                    style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                  />
                )}
              />
            </Card>
          ))
        )}
      </ScrollView>

      {/* ---------------- MODAL PARA CREAR GRUPO ---------------- */}
      <Portal>
        <Modal
          visible={showModal}
          onDismiss={() => setShowModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Crear nuevo grupo</Text>

          <TextInput
            label="Nombre del grupo"
            value={name}
            onChangeText={setName}
            mode="outlined"
            textColor="#fff"
            style={styles.input}
          />

          <TextInput
            label="Descripción (opcional)"
            value={description}
            onChangeText={setDescription}
            mode="outlined"
            textColor="#fff"
            style={styles.input}
          />

          {/* ---------------- Sección de dispositivos ---------------- */}
          <Text style={styles.modalSubtitle}>Selecciona dispositivos:</Text>

          {loadingDevices ? (
            <ActivityIndicator color="#16E29A" size="small" />
          ) : devices.length === 0 ? (
            <Text style={{ color: "#C7C7C7" }}>No tienes dispositivos.</Text>
          ) : (
            devices.map((dev) => (
              <Card
                key={dev.id}
                style={styles.deviceCard}
                onPress={() => toggleDevice(dev.id)}
              >
                <View style={styles.deviceRow}>
                  <Checkbox
                    status={
                      selectedDevices.includes(dev.id) ? "checked" : "unchecked"
                    }
                    onPress={() => toggleDevice(dev.id)}
                    color="#16E29A"
                  />

                  <View>
                    <Text style={{ color: "#fff" }}>{dev.name}</Text>
                    <Text style={{ color: "#C7C7C7", fontSize: 12 }}>
                      {dev.type} • {dev.ip}
                    </Text>
                  </View>
                </View>
              </Card>
            ))
          )}

          <Button
            mode="contained"
            buttonColor="#16E29A"
            textColor="#0A1A2F"
            loading={saving}
            onPress={handleCreateGroup}
          >
            Crear grupo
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
    marginBottom: 12,
  },

  noGroups: {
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

  modalSubtitle: {
    color: "#16E29A",
    fontSize: 14,
    marginBottom: 6,
    marginTop: 10,
    fontWeight: "600",
  },

  input: {
    marginBottom: 16,
  },

  deviceCard: {
    backgroundColor: "#0A121A",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    padding: 10,
    borderRadius: 12,
    marginBottom: 8,
  },

  deviceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
