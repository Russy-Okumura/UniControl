import React, { useEffect, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { Text, Avatar } from "react-native-paper";
import { auth, db } from "../services/firebase";
import { doc, onSnapshot } from "firebase/firestore";

export default function DashboardHeader() {
  const [name, setName] = useState("Usuario");
  const [email, setEmail] = useState("");

  const { width, height } = useWindowDimensions();
  const isSmallDevice = height < 700;  // 👉 Para ajustar en teléfonos chicos

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const ref = doc(db, "Users", user.uid);

    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setName(data.Nombre || "Usuario");
        setEmail(data.Correo || user.email);
      }
    });

    return unsub;
  }, []);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        width: "100%",
        paddingRight: 16,
        paddingVertical: isSmallDevice ? 4 : 8, // 🔥 reduce tamaño en móviles
      }}
    >

      {/* Datos del usuario */}
      <View
        style={{
          marginRight: 10,
          alignItems: "flex-end",
          maxWidth: width * 0.5, // evita que el texto se salga
        }}
      >
        <Text
          style={{
            color: "#fff",
            fontWeight: "bold",
            fontSize: isSmallDevice ? 14 : 16,
          }}
          numberOfLines={1}
        >
          ¡Hola {name}!
        </Text>

        <Text
          style={{
            color: "#C7C7C7",
            fontSize: isSmallDevice ? 10 : 12,
          }}
          numberOfLines={1}
        >
          {email}
        </Text>
      </View>

      {/* Avatar */}
      <Avatar.Icon
        size={isSmallDevice ? 36 : 40}
        icon="account"
        style={{ backgroundColor: "#16E29A" }}
        color="#0A1A2F"
      />
    </View>
  );
}
