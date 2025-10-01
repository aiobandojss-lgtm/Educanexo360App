// src/components/common/UserAvatar.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface UserAvatarProps {
  name: string;
  role?: string;
  size?: number;
  imageUri?: string;
  backgroundColor?: string; // ← AGREGAR ESTA LÍNEA
}

const UserAvatar: React.FC<UserAvatarProps> = ({ name, size = 48 }) => {
  const getInitials = (fullName: string): string => {
    const names = fullName.trim().split(" ");
    if (names.length === 1) {
      return names[0].substring(0, 2).toUpperCase();
    }
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(name);

  return (
    <View
  style={[
    styles.container,
    { 
      width: size, 
      height: size, 
      borderRadius: size * 0.3,
      backgroundColor: "#6366f1" // Color de fondo predeterminado
    },
  ]}
>
      <Text style={[styles.initials, { fontSize: size * 0.35 }]}>
        {initials}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
  },
  initials: {
    color: "white",
    fontWeight: "700",
  },
});

export default UserAvatar;
