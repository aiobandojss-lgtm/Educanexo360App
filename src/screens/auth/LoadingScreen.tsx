// src/screens/auth/LoadingScreen.tsx
import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from "react-native";
import LinearGradient from 'react-native-linear-gradient';
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

const LoadingScreen: React.FC = () => {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start();
  });

  return (
    <LinearGradient
      colors={[colors.primary, colors.secondary]}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>E360</Text>
          </View>
          <Text style={styles.appName}>EDUCANEXO360</Text>
          <Text style={styles.tagline}>Tu colegio en tus manos</Text>
        </View>

        {/* Loading Indicator */}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.white} />
          <Text style={styles.loadingText}>Cargando...</Text>
        </View>

        {/* Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Versión 1.0.0</Text>
          <Text style={styles.copyrightText}>
            © 2024 EDUCANEXO360. Todos los derechos reservados.
          </Text>
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    paddingVertical: spacing.xl * 2,
  },
  logoContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  logo: {
    width: 120,
    height: 120,
    backgroundColor: colors.white,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    ...typography.logoText,
    color: colors.primary,
  },
  appName: {
    ...typography.appName,
    color: colors.white,
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  tagline: {
    ...typography.tagline,
    color: colors.white,
    opacity: 0.9,
    textAlign: "center",
  },
  loadingContainer: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  loadingText: {
    ...typography.body1,
    color: colors.white,
    marginTop: spacing.md,
    fontWeight: "500",
  },
  versionContainer: {
    alignItems: "center",
  },
  versionText: {
    ...typography.caption,
    color: colors.white,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  copyrightText: {
    ...typography.caption,
    color: colors.white,
    opacity: 0.7,
    textAlign: "center",
    fontSize: 10,
  },
});

export default LoadingScreen;
