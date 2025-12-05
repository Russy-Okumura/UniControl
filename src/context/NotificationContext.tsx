import React, { createContext, useContext, useState } from "react";
import { Snackbar, Text } from "react-native-paper";

const NotificationContext = createContext<any>(null);

export const NotificationProvider = ({ children }: any) => {
  const [data, setData] = useState({
    visible: false,
    message: "",
    type: "info",
  });

  const notify = (message: string, type: "success" | "error" | "info" = "info") => {
    setData({ visible: true, message, type });
  };

  const hide = () => {
    setData({ ...data, visible: false });
  };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}

      <Snackbar
  visible={data.visible}
  onDismiss={hide}
  duration={2600}
  wrapperStyle={{
    alignSelf: "center",     // 🔥 centra el snackbar
    width: "40%",            // 🔥 reduce el ancho (prueba 70–90%)
  }}
  style={{
    backgroundColor:
      data.type === "error"
        ? "#E54848"
        : data.type === "success"
        ? "#16E29A"
        : "#34404F",
    borderRadius: 12,
    paddingVertical: 6,
    alignItems: "center",
  }}
>
  <Text
    style={{
      color: data.type === "success" ? "#0A1A2F" : "#fff",
      fontWeight: "600",
      fontSize: 14,
      textAlign: "center",
    }}
  >
    {data.message}
  </Text>
</Snackbar>


    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
