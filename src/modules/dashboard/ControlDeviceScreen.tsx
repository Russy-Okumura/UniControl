import React, { useState } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import {
  Button,
  Card,
  Text,
  TextInput,
  ActivityIndicator,
  Avatar,
  IconButton,
} from "react-native-paper";

// 🔥 Importa el NotificationContext
import { useNotification } from "../../context/NotificationContext";

export default function ControlDeviceScreen({ route }: any) {
  const { device } = route.params;

  const { notify } = useNotification(); // 🔥 Hook de notificaciones

  const [loading, setLoading] = useState(false);
  const [customCmd, setCustomCmd] = useState("");
  const [systemInfo, setSystemInfo] = useState<any>(null);

  const baseURL = `http://${device.ip}:5000`;

  // -------------------------------------------------------
  // 🔥 FUNCIÓN UNIVERSAL DE COMANDOS + NOTIFICACIONES
  // -------------------------------------------------------
  async function sendCommand(
    endpoint: string,
    type:
      | "shutdown"
      | "restart"
      | "app"
      | "mute"
      | "unmute"
      | "volume"
      | "default" = "default"
  ) {
    try {
      setLoading(true);
      const res = await fetch(`${baseURL}${endpoint}`);
      const json = await res.json();

      // 🎉 Notificaciones personalizadas
      if (type === "shutdown") {
        notify("El dispositivo se está apagando…", "error");
        return;
      }

      if (type === "restart") {
        notify("Reiniciando dispositivo…", "info");
        return;
      }

      if (type === "mute") {
        notify("Dispositivo silenciado", "info");
        return;
      }

      if (type === "unmute") {
        notify("Sonido activado", "success");
        return;
      }

      if (type === "app") {
        notify("Aplicación iniciada correctamente", "success");
        return;
      }

      // 🎧 Volumen → sin notificación
      if (type === "volume") return;

      notify("Acción ejecutada correctamente", "success");
    } catch (error) {
      notify("No se pudo conectar al dispositivo", "error");
    } finally {
      setLoading(false);
    }
  }

  // -------------------------------------------------------
  // Obtener información del sistema
  // -------------------------------------------------------
  async function fetchSystemInfo() {
    try {
      setLoading(true);
      const res = await fetch(`${baseURL}/device/info`);
      const json = await res.json();
      setSystemInfo(json);
      notify("Información actualizada", "success");
    } catch {
      notify("No se pudo obtener la información del sistema", "error");
    } finally {
      setLoading(false);
    }
  }

  // -------------------------------------------------------
  // Comando CMD personalizado
  // -------------------------------------------------------
  async function runCustomCommand() {
    if (!customCmd.trim()) return;

    try {
      setLoading(true);
      const res = await fetch(`${baseURL}/device/cmd/${customCmd}`);
      const json = await res.json();
      notify("Comando ejecutado correctamente", "success");
    } catch {
      notify("No se pudo ejecutar el comando", "error");
    } finally {
      setLoading(false);
    }
  }

  // -------------------------------------------------------
  // INTERFAZ
  // -------------------------------------------------------
  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      {/* Encabezado */}
      <Card style={styles.deviceCard}>
        <Card.Title
          title={device.name}
          titleStyle={{ color: "#fff", fontSize: 18 }}
          subtitle={`IP: ${device.ip}  •  Tipo: ${device.type}`}
          subtitleStyle={{ color: "#C7C7C7" }}
          left={() => (
            <Avatar.Icon
              icon="monitor"
              color="#16E29A"
              style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
            />
          )}
        />
      </Card>

      {/* Información del sistema */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Información del sistema" titleStyle={styles.sectionTitle} />

        <Button
          mode="contained"
          buttonColor="#16E29A"
          textColor="#0A1A2F"
          onPress={fetchSystemInfo}
        >
          Actualizar
        </Button>

        {systemInfo && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>SO: {systemInfo.system}</Text>
            <Text style={styles.infoText}>Versión: {systemInfo.release}</Text>
            <Text style={styles.infoText}>CPU: {systemInfo.processor}</Text>
          </View>
        )}
      </Card>

      {/* Acciones principales */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Acciones rápidas" titleStyle={styles.sectionTitle} />

        <View style={styles.row}>
          <IconButton
            icon="power"
            mode="contained"
            containerColor="#CF2A27"
            iconColor="white"
            size={40}
            onPress={() => sendCommand("/device/shutdown", "shutdown")}
          />

          <IconButton
            icon="restart"
            mode="contained"
            containerColor="#FFB300"
            iconColor="#000"
            size={40}
            onPress={() => sendCommand("/device/restart", "restart")}
          />
        </View>
      </Card>

      {/* Volumen */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Volumen" titleStyle={styles.sectionTitle} />

        <View style={styles.row}>
          <IconButton
            icon="volume-minus"
            mode="contained"
            containerColor="#16E29A"
            iconColor="#0A1A2F"
            size={40}
            onPress={() => sendCommand("/volume/down", "volume")}
          />

          <IconButton
            icon="volume-mute"
            mode="contained"
            containerColor="#CF2A27"
            iconColor="white"
            size={40}
            onPress={() => sendCommand("/volume/mute", "mute")}
          />

          <IconButton
            icon="volume-plus"
            mode="contained"
            containerColor="#16E29A"
            iconColor="#0A1A2F"
            size={40}
            onPress={() => sendCommand("/volume/up", "volume")}
          />
        </View>

        <Button
          mode="contained"
          buttonColor="#16E29A"
          textColor="#0A1A2F"
          style={{ marginTop: 12 }}
          onPress={() => sendCommand("/volume/unmute", "unmute")}
        >
          Activar sonido
        </Button>
      </Card>

      {/* Aplicaciones */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Aplicaciones" titleStyle={styles.sectionTitle} />

        <View style={styles.row}>
          {/* Opera GX */}
<IconButton
  icon="web"   // puedes usar "alpha-o-circle" si quieres la letra "O"
  mode="contained"
  containerColor="#16E29A"
  iconColor="#0A1A2F"
  size={40}
  onPress={() => sendCommand("/device/open/opera", "app")}
/>

          <IconButton
            icon="spotify"
            mode="contained"
            containerColor="#16E29A"
            iconColor="#0A1A2F"
            size={40}
            onPress={() => sendCommand("/device/open/spotify", "app")}
          />

          <IconButton
            icon="file-document-outline"
            mode="contained"
            containerColor="#16E29A"
            iconColor="#0A1A2F"
            size={40}
            onPress={() => sendCommand("/device/open/notepad", "app")}
          />
        </View>
      </Card>

      {/* Comando personalizado */}
      <Card style={styles.sectionCard}>
        <Card.Title title="CMD personalizado" titleStyle={styles.sectionTitle} />

        <TextInput
          label="Comando CMD"
          value={customCmd}
          onChangeText={setCustomCmd}
          mode="outlined"
          textColor="#fff"
          style={{ marginBottom: 16 }}
        />

        <Button
          mode="contained"
          buttonColor="#16E29A"
          textColor="#0A1A2F"
          onPress={runCustomCommand}
        >
          Ejecutar comando
        </Button>
      </Card>

      {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#141F36",
    padding: 16,
  },

  deviceCard: {
    backgroundColor: "#0A121A",
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  sectionCard: {
    backgroundColor: "#0A121A",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  sectionTitle: {
    color: "#fff",
  },

  infoBox: {
    marginTop: 10,
  },

  infoText: {
    color: "#C7C7C7",
    marginBottom: 4,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
});
