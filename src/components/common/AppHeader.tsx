// src/components/common/AppHeader.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  gradientColors?: string[];
  rightComponent?: React.ReactNode;
  onBack?: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  rightComponent,
}) => {
  return (
    <View style={styles.header}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "white",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "white",
    opacity: 0.9,
    fontWeight: "500",
  },
  rightContainer: {
    marginLeft: 16,
  },
});

export default AppHeader;
