// src/components/common/BackButton.tsx
import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";

const BackButton: React.FC = () => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      (navigation as any).navigate("MainTabs");
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handleBack}>
      <Text style={styles.text}>← Volver</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  text: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});

export default BackButton;
