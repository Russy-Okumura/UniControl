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
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../services/firebase";
import { useNotification } from "../../context/NotificationContext";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const { notify } = useNotification();

  const handleLogin = async () => {
    try {
      if (!email || !password) return notify("Completa ambos campos.", "error");

      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigation.replace("Auth");
    } catch (error) {
      notify("Correo o contraseña incorrectos.", "error");
      console.log(error);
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
              paddingVertical: 40, // 🔥 evita que quede arriba en tablet
            }}
          >
            {/* === CARD === */}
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

              <Text style={styles.title}>¡Hola!</Text>
              <Text style={styles.subtitle}>Bienvenido de nuevo</Text>

              {/* ===== CORREO ===== */}
              <View style={{ marginBottom: 2 }}>
                <Text style={styles.label}>Correo electrónico</Text>

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  mode="outlined"
                  outlineColor="rgba(255,255,255,0.2)"
                  activeOutlineColor="#16E29A"
                  textColor="#FFFFFF"
                  placeholder="Ingrese su correo"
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
                  placeholder="Ingrese su contraseña"
                  style={styles.input}
                />
              </View>

              {/* ===== BOTÓN ===== */}
              <Button
                mode="contained"
                onPress={handleLogin}
                loading={loading}
                style={styles.button}
                labelStyle={{ fontSize: 16 }}
                contentStyle={{ height: 48 }}
              >
                Iniciar Sesión
              </Button>

              <Button
                mode="text"
                onPress={() => navigation.navigate("Register")}
                textColor="#16E29A"
                style={{ marginTop: 8 }}
              >
                Crear cuenta nueva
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
    fontSize: 30,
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
    height: 48,
  },
});

