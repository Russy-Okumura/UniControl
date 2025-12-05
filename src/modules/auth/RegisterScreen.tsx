import React, { useState } from "react";
import {
  View,
  StyleSheet,
  useWindowDimensions,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../services/firebase";
import { createUserProfile } from "../../services/firebase";
import { useNotification } from "../../context/NotificationContext";

export default function RegisterScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const { notify } = useNotification();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      notify("Completa todos los campos.", "error");
      return;
    }

    try {
      setLoading(true);

      const credentials = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await createUserProfile(credentials.user.uid, name.trim(), email.trim());

      notify("Cuenta creada correctamente.", "success");
      navigation.replace("Login");
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        notify("Este correo ya está registrado. Inicia sesión para continuar.", "error");
      } else if (err.code === "auth/invalid-email") {
        notify("El correo no es válido.", "error");
      } else if (err.code === "auth/weak-password") {
        notify("La contraseña es muy débil. Usa al menos 6 caracteres.", "error");
      } else {
        notify("Ocurrió un error al crear la cuenta. Inténtalo más tarde.", "error");
      }

      console.log("Register error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              paddingHorizontal: 16,
              paddingVertical: 40, // 🔥 evita que se quede arriba en tablet
            }}
          >
            <View style={[styles.card, { padding: isDesktop ? 50 : 26 }]}>
              
              {/* LOGO */}
              <Image
                source={require("../../../assets/logo_unicontrol.png")}
                style={{
                  width: isDesktop ? 110 : 85,
                  height: isDesktop ? 110 : 85,
                  alignSelf: "center",
                  marginBottom: 10,
                }}
                resizeMode="contain"
              />

              <Text style={styles.title}>Crear cuenta</Text>
              <Text style={styles.subtitle}>Registra tu información</Text>

              {/* ===== NOMBRE ===== */}
              <View style={{ marginBottom: 2 }}>
                <Text style={styles.label}>Nombre completo</Text>

                <TextInput
                  value={name}
                  onChangeText={setName}
                  mode="outlined"
                  outlineColor="rgba(255,255,255,0.2)"
                  activeOutlineColor="#16E29A"
                  textColor="#FFFFFF"
                  placeholder="Ingresa tu nombre"
                  style={styles.input}
                />
              </View>

              {/* ===== CORREO ===== */}
              <View style={{ marginBottom: 2 }}>
                <Text style={styles.label}>Correo electrónico</Text>

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  mode="outlined"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  outlineColor="rgba(255,255,255,0.2)"
                  activeOutlineColor="#16E29A"
                  textColor="#FFFFFF"
                  placeholder="Ingresa tu correo"
                  style={styles.input}
                />
              </View>

              {/* ===== CONTRASEÑA ===== */}
              <View style={{ marginBottom: 5 }}>
                <Text style={styles.label}>Contraseña</Text>

                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  mode="outlined"
                  outlineColor="rgba(255,255,255,0.2)"
                  activeOutlineColor="#16E29A"
                  textColor="#FFFFFF"
                  placeholder="Ingresa tu contraseña"
                  style={styles.input}
                />
              </View>

              {/* BOTÓN */}
              <Button
                mode="contained"
                loading={loading}
                onPress={handleRegister}
                style={styles.button}
                contentStyle={{ height: 48 }}
              >
                Registrar
              </Button>

              {/* Volver a login */}
              <Button
                mode="text"
                onPress={() => navigation.navigate("Login")}
                textColor="#16E29A"
                style={{ marginTop: 8 }}
              >
                Ya tengo cuenta
              </Button>

            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#141F36",
  },

  card: {
    backgroundColor: "#080F18",
    borderRadius: 22,
    width: "100%",
    maxWidth: 450,
    alignSelf: "center",
  },

  title: {
    fontSize: 28,
    color: "#fff",
    fontWeight: "800",
    marginTop: 10,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 16,
    color: "#C7C7C7",
    marginBottom: 25,
    textAlign: "center",
  },

  label: {
    color: "#C7C7C7",
    marginBottom: 6,
    marginLeft: 4,
  },

  input: {
    marginBottom: 14,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 8,
  },

  button: {
    backgroundColor: "#16E29A",
    marginTop: 10,
    borderRadius: 8,
  },
});


