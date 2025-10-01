// src/screens/auth/LoginScreen.tsx - VERSIÓN LIMPIA
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { TextInput, Button, ActivityIndicator } from "react-native-paper";
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Por favor ingresa tu email y contraseña");
      return;
    }

    setIsLoading(true);

    try {
      const success = await login(email.trim(), password);

      if (success) {
        console.log("Login exitoso");
      }
    } catch (error: any) {
      console.error("Error en login:", error);

      const errorMessage = error.message || "Error al iniciar sesión";

      if (errorMessage.includes("No se pudo conectar")) {
        Alert.alert(
          "Error de conexión",
          "No se pudo conectar con el servidor. Por favor verifica tu conexión a internet e intenta nuevamente.",
          [
            { text: "Reintentar", onPress: () => handleLogin() },
            { text: "Cancelar", style: "cancel" },
          ]
        );
      } else if (errorMessage.includes("incorrectos")) {
        Alert.alert(
          "Error de autenticación",
          "Email o contraseña incorrectos."
        );
      } else {
        Alert.alert("Error", errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.primary, colors.secondary]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.content}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {/* Logo y título */}
          <View style={styles.header}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>E360</Text>
            </View>
            <Text style={styles.appName}>EDUCANEXO360</Text>
            <Text style={styles.tagline}>Tu colegio en tus manos</Text>
            <Text style={styles.subtitle}>La plataforma que une a toda la comunidad educativa</Text>
          </View>

          {/* Formulario de login */}
          <View style={styles.form}>
            <TextInput
              label="Email institucional"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
              contentStyle={styles.inputContent}
              outlineStyle={styles.inputOutline}
              textColor={colors.white}
              placeholderTextColor="rgba(255,255,255,0.7)"
              editable={!isLoading}
              theme={{
                colors: {
                  onSurface: colors.white,
                  onSurfaceVariant: "rgba(255,255,255,0.7)",
                  outline: "rgba(255,255,255,0.3)",
                  primary: colors.white,
                  surface: "transparent",
                  surfaceVariant: "rgba(255,255,255,0.15)",
                },
              }}
            />

            <TextInput
              label="Contraseña"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry={!showPassword}
              style={styles.input}
              contentStyle={styles.inputContent}
              outlineStyle={styles.inputOutline}
              textColor={colors.white}
              placeholderTextColor="rgba(255,255,255,0.7)"
              editable={!isLoading}
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                  color="rgba(255,255,255,0.7)"
                  disabled={isLoading}
                />
              }
              theme={{
                colors: {
                  onSurface: colors.white,
                  onSurfaceVariant: "rgba(255,255,255,0.7)",
                  outline: "rgba(255,255,255,0.3)",
                  primary: colors.white,
                  surface: "transparent",
                  surfaceVariant: "rgba(255,255,255,0.15)",
                },
              }}
            />

            <Button
              mode="contained"
              onPress={handleLogin}
              disabled={isLoading}
              style={styles.loginButton}
              contentStyle={styles.loginButtonContent}
              labelStyle={styles.loginButtonLabel}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                "Iniciar Sesión"
              )}
            </Button>

            <Text style={styles.footerText}>
              ¿Primera vez? Solicita tus credenciales en la institución
            </Text>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: spacing.xl * 2,
  },
  logo: {
    width: 100,
    height: 100,
    backgroundColor: colors.white,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.lg,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  logoText: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.primary,
    ...typography.h2,
  },
  appName: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.white,
    marginBottom: spacing.xs,
    textAlign: "center",
    ...typography.h3,
  },
  tagline: {
    fontSize: 16,
    color: colors.white,
    opacity: 0.95,
    textAlign: "center",
    fontWeight: "600",
    ...typography.body1,
  },
  subtitle: {
    fontSize: 13,
    color: colors.white,
    opacity: 0.85,
    textAlign: "center",
    marginTop: spacing.xs,
    fontStyle: "italic",
    ...typography.caption,
  },
  form: {
    width: "100%",
    maxWidth: 300,
    alignSelf: "center",
  },
  input: {
    marginBottom: spacing.lg,
    backgroundColor: "rgba(255,255,255,0.15)",
    height: 64,
  },
  inputContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
  },
  inputOutline: {
    borderColor: "rgba(255,255,255,0.3)",
    borderWidth: 1,
  },
  loginButton: {
    backgroundColor: colors.white,
    marginTop: spacing.lg,
    borderRadius: 16,
    height: 56,
  },
  loginButtonContent: {
    paddingVertical: spacing.xs,
    height: 56,
  },
  loginButtonLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.primary,
    ...typography.button,
  },
  footerText: {
    fontSize: 13,
    color: colors.white,
    opacity: 0.8,
    textAlign: "center",
    marginTop: spacing.lg,
    ...typography.caption,
  },
});

export default LoginScreen;