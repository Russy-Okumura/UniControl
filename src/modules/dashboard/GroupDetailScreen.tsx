// src/modules/dashboard/GroupDetailScreen.tsx

import React, { useEffect, useState } from "react";
import { View, ScrollView, Alert, StyleSheet } from "react-native";
import {
  Text,
  Card,
  Button,
  IconButton,
  Modal,
  Portal,
  ActivityIndicator,
  TextInput,
} from "react-native-paper";

import {
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import {
  doc,
  getDoc,
  deleteDoc,
  updateDoc,
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

import { db, auth } from "../../services/firebase";
import { DashboardStackParamList } from "../../navigation/DashboardNavigator";

type GroupDetailRoute = RouteProp<DashboardStackParamList, "GroupDetail">;
type GroupDetailNav = NativeStackNavigationProp<
  DashboardStackParamList,
  "GroupDetail"
>;

export default function GroupDetailScreen() {
  const navigation = useNavigation<GroupDetailNav>();
  const route = useRoute<GroupDetailRoute>();
  const { group } = route.params;

  const [groupData, setGroupData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modal agregar dispositivo
  const [showAddModal, setShowAddModal] = useState(false);
  const [allDevices, setAllDevices] = useState<any[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(true);

  // Modal editar grupo
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    loadGroupData();
    loadUserDevices();
  }, []);

  // ==========================================================
  // 🔥 Cargar dispositivos del usuario
  // ==========================================================
  async function loadUserDevices() {
    const user = auth.currentUser;
    if (!user) return;

    const ref = collection(db, "Device");
    const q = query(ref, where("userId", "==", user.uid));

    onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setAllDevices(list);
      setLoadingDevices(false);
    });
  }

  // ==========================================================
  // 🔥 Cargar grupo + convertir IDs en objetos reales
  // ==========================================================
  async function loadGroupData() {
    try {
      const ref = doc(db, "Groups", group.id);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        setLoading(false);
        return;
      }

      const data = snap.data();

      // Cargar valores en inputs
      setEditName(data.name || "");
      setEditDescription(data.description || "");

      if (!data.devices || data.devices.length === 0) {
        setGroupData({ id: snap.id, ...data, devices: [] });
        setLoading(false);
        return;
      }

      const deviceRefs = data.devices.map((devId: string) =>
        getDoc(doc(db, "Device", devId))
      );

      const deviceSnaps = await Promise.all(deviceRefs);

      const deviceObjects = deviceSnaps
        .filter((d) => d.exists())
        .map((d) => ({ id: d.id, ...d.data() }));

      setGroupData({
        id: snap.id,
        ...data,
        devices: deviceObjects,
      });

      setLoading(false);
    } catch (err) {
      console.log("Error loading group:", err);
      setLoading(false);
    }
  }

  // ==========================================================
  // 🔥 Guardar cambios del grupo
  // ==========================================================
  async function saveGroupEdits() {
    if (!editName.trim()) {
      alert("El nombre no puede estar vacío");
      return;
    }

    await updateDoc(doc(db, "Groups", group.id), {
      name: editName.trim(),
      description: editDescription.trim(),
    });

    setShowEditModal(false);
    loadGroupData();
  }

  // ==========================================================
  // 🔥 Agregar dispositivo al grupo
  // ==========================================================
  async function addDeviceToGroup(deviceId: string) {
    const currentIds = groupData.devices.map((d: any) => d.id);

    if (currentIds.includes(deviceId)) {
      alert("Este dispositivo ya está en el grupo");
      return;
    }

    const updated = [...currentIds, deviceId];

    await updateDoc(doc(db, "Groups", group.id), {
      devices: updated,
    });

    setShowAddModal(false);
    loadGroupData();
  }

  // ==========================================================
  // 🔥 Eliminar dispositivo
  // ==========================================================
  async function removeDevice(deviceId: string) {
    Alert.alert(
      "Eliminar dispositivo",
      "¿Deseas quitar este dispositivo del grupo?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const remaining = groupData.devices
              .map((d: any) => d.id)
              .filter((id: string) => id !== deviceId);

            await updateDoc(doc(db, "Groups", group.id), {
              devices: remaining,
            });

            loadGroupData();
          },
        },
      ]
    );
  }

  // ==========================================================
  // 🔥 Eliminar grupo
  // ==========================================================
  async function deleteGroup() {
    Alert.alert("Eliminar grupo", "¿Seguro que deseas eliminar este grupo?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "Groups", group.id));
          navigation.goBack();
        },
      },
    ]);
  }

  // ==========================================================
  // 🔥 Render
  // ==========================================================
  return (
    <ScrollView style={styles.container}>
      {loading && (
        <Text style={{ color: "#fff", textAlign: "center", marginTop: 20 }}>
          Cargando grupo...
        </Text>
      )}

      {!loading && groupData && (
        <View>
          {/* CABECERA DEL GRUPO */}
          <Card style={styles.card}>
            <Card.Title
              title={groupData.name}
              subtitle={`${groupData.devices.length} dispositivos`}
              titleStyle={{ color: "#fff" }}
              subtitleStyle={{ color: "#8EA4C0" }}
              right={() => (
                <IconButton
                  icon="pencil"
                  iconColor="#16E29A"
                  onPress={() => setShowEditModal(true)}
                />
              )}
            />
          </Card>

          {/* LISTA DE DISPOSITIVOS */}
          <Text style={styles.sectionTitle}>Dispositivos del grupo</Text>

          {groupData.devices.map((device: any) => (
            <Card key={device.id} style={styles.deviceCard}>
              <Card.Title
                title={device.name}
                subtitle={device.ip}
                titleStyle={{ color: "#fff" }}
                subtitleStyle={{ color: "#8EA4C0" }}
                left={() => <IconButton icon="devices" iconColor="#16E29A" />}
                right={() => (
                  <IconButton
                    icon="delete"
                    iconColor="#FF4D4D"
                    onPress={() => removeDevice(device.id)}
                  />
                )}
              />
            </Card>
          ))}

          {/* BOTÓN AGREGAR */}
          <Button
            mode="contained"
            style={styles.addButton}
            textColor="#0A1A2F"
            onPress={() => setShowAddModal(true)}
          >
            Agregar dispositivo
          </Button>

          {/* BOTÓN ELIMINAR */}
          <Button
            mode="outlined"
            textColor="#FF4D4D"
            style={{ marginTop: 20, borderColor: "#FF4D4D" }}
            onPress={deleteGroup}
          >
            Eliminar grupo
          </Button>
        </View>
      )}

      {/* ==================================================
          MODAL AGREGAR DISPOSITIVO
      ================================================== */}
      <Portal>
        <Modal
          visible={showAddModal}
          onDismiss={() => setShowAddModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Agregar dispositivo</Text>

          {loadingDevices ? (
            <ActivityIndicator color="#16E29A" />
          ) : (
            allDevices.map((dev) => (
              <Card
                key={dev.id}
                style={styles.deviceCard}
                onPress={() => addDeviceToGroup(dev.id)}
              >
                <Card.Title
                  title={dev.name}
                  subtitle={dev.ip}
                  titleStyle={{ color: "#fff" }}
                  subtitleStyle={{ color: "#8EA4C0" }}
                  left={() => (
                    <IconButton icon="plus" iconColor="#16E29A" />
                  )}
                />
              </Card>
            ))
          )}
        </Modal>
      </Portal>

      {/* ==================================================
          MODAL EDITAR GRUPO
      ================================================== */}
      <Portal>
        <Modal
          visible={showEditModal}
          onDismiss={() => setShowEditModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Editar grupo</Text>

          {/* 🔥 FIX TEXTINPUT VISIBLE EN MODO OSCURO */}
          <TextInput
            label="Nombre del grupo"
            value={editName}
            onChangeText={setEditName}
            mode="outlined"
            textColor="#fff"
            underlineColor="transparent"
            style={{ marginBottom: 16 }}
            theme={{
              colors: {
                primary: "#16E29A",
                onSurfaceVariant: "#8EA4C0",
                outline: "#16E29A",
                background: "#0D1622",
              },
            }}
            outlineStyle={{ borderRadius: 12 }}
          />

          <TextInput
            label="Descripción"
            value={editDescription}
            onChangeText={setEditDescription}
            multiline
            mode="outlined"
            textColor="#fff"
            underlineColor="transparent"
            style={{ marginBottom: 16 }}
            theme={{
              colors: {
                primary: "#16E29A",
                onSurfaceVariant: "#8EA4C0",
                outline: "#16E29A",
                background: "#0D1622",
              },
            }}
            outlineStyle={{ borderRadius: 12 }}
          />

          <Button
            mode="contained"
            buttonColor="#16E29A"
            textColor="#0A1A2F"
            onPress={saveGroupEdits}
          >
            Guardar cambios
          </Button>
        </Modal>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080F18", padding: 16 },
  card: { backgroundColor: "#0D1622", marginBottom: 20 },
  deviceCard: {
    backgroundColor: "#0D1622",
    marginBottom: 12,
    borderRadius: 12,
    padding: 5,
  },
  sectionTitle: {
    color: "#8EA4C0",
    marginBottom: 8,
    marginTop: 16,
    fontSize: 16,
  },
  addButton: {
    marginTop: 10,
    backgroundColor: "#16E29A",
    paddingVertical: 6,
    borderRadius: 10,
  },
  modal: {
    backgroundColor: "#0D1622",
    padding: 20,
    margin: 20,
    borderRadius: 16,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 12,
  },
});
