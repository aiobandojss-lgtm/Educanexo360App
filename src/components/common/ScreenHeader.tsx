// src/components/common/ScreenHeader.tsx - NUEVO COMPONENTE
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  backDestination?: string;
  gradientColors?: string[];
  rightComponent?: React.ReactNode;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  backDestination = "MainTabs",
  rightComponent,
}) => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      (navigation as any).navigate(backDestination);
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.content}>
        {/* Back Button */}
        {showBack && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backText}>← Volver</Text>
          </TouchableOpacity>
        )}

        {/* Title Section */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

        {/* Right Component */}
        {rightComponent && (
          <View style={styles.rightContainer}>{rightComponent}</View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#6366f1",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  content: {
    flexDirection: "column",
  },
  backButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  backText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "white",
    marginBottom: 4,
    flex: 1,
  },
  subtitle: {
    fontSize: 16,
    color: "white",
    opacity: 0.9,
    fontWeight: "500",
  },
  rightContainer: {
    position: "absolute",
    right: 0,
    top: 60, // Adjust based on back button
  },
});

export default ScreenHeader;
