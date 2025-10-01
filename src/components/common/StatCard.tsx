import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors, spacing, typography } from "../../constants/theme";

interface StatCardProps {
  number: string | number;
  label: string;
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ number, label, onPress }) => {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container style={styles.container} onPress={onPress}>
      <Text style={styles.number}>{number}</Text>
      <Text style={styles.label}>{label}</Text>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    minHeight: 80,
  },
  number: {
    ...typography.statNumber,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.statLabel,
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
  },
});

export default StatCard;
