// src/screens/profile/ChangePasswordScreen.tsx - SIMPLE Y SIN BUGS
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/auth/authService";

const ChangePasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  
  // Estados del formulario - SIMPLE
  const [passwordActual, setPasswordActual] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showActual, setShowActual] = useState(false);
  const [showNueva, setShowNueva] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);

  // VALIDACIÓN SIMPLE - Solo cuando se necesite
  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!passwordActual.trim()) {
      newErrors.passwordActual = "La contraseña actual es requerida";
    }

    if (!nuevaPassword.trim()) {
      newErrors.nuevaPassword = "La nueva contraseña es requerida";
    } else if (nuevaPassword.length < 6) {
      newErrors.nuevaPassword = "La contraseña debe tener al menos 6 caracteres";
    }

    if (!confirmarPassword.trim()) {
      newErrors.confirmarPassword = "Debe confirmar la nueva contraseña";
    } else if (nuevaPassword !== confirmarPassword) {
      newErrors.confirmarPassword = "Las contraseñas no coinciden";
    }

    if (passwordActual && nuevaPassword && passwordActual === nuevaPassword) {
      newErrors.nuevaPassword = "La nueva contraseña debe ser diferente a la actual";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!user) {
      Alert.alert("Error", "No hay usuario autenticado");
      return;
    }

    if (!validateForm()) {
      Alert.alert("Error", "Por favor corrige los errores en el formulario");
      return;
    }

    try {
      setLoading(true);

      await authService.changePassword(user._id, {
        passwordActual,
        nuevaPassword,
      });

      // Limpiar formulario
      setPasswordActual("");
      setNuevaPassword("");
      setConfirmarPassword("");
      setErrors({});

      Alert.alert(
        "Éxito",
        "Contraseña actualizada exitosamente",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      let errorMessage = "Error al cambiar la contraseña";
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const hasChanges = passwordActual || nuevaPassword || confirmarPassword;
    
    if (hasChanges) {
      Alert.alert(
        "Cancelar",
        "¿Estás seguro de que quieres cancelar? Se perderán los cambios no guardados.",
        [
          { text: "No", style: "cancel" },
          { text: "Sí, cancelar", style: "destructive", onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const isFormValid = passwordActual && nuevaPassword && confirmarPassword && Object.keys(errors).length === 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>← Cancelar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cambiar Contraseña</Text>
        <TouchableOpacity 
          onPress={handleSave} 
          style={[
            styles.headerButton, 
            styles.saveButton,
            (!isFormValid || loading) && styles.saveButtonDisabled
          ]}
          disabled={!isFormValid || loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={[
              styles.saveButtonText,
              (!isFormValid || loading) && styles.saveButtonTextDisabled
            ]}>
              Guardar
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView 
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Información del usuario */}
          <View style={styles.userInfoCard}>
            <View style={styles.avatarSection}>
              <View style={[styles.avatar, { backgroundColor: "#f59e0b" }]}>
                <Text style={styles.avatarText}>🔒</Text>
              </View>
              <Text style={styles.userNameText}>
                {user?.nombre} {user?.apellidos}
              </Text>
              <Text style={styles.userRoleText}>
                Cambio de contraseña de seguridad
              </Text>
            </View>
          </View>

          {/* Formulario */}
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>🔐 Nueva Contraseña</Text>
            
            {/* Contraseña Actual */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🔑 Contraseña Actual</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    errors.passwordActual && styles.textInputError,
                  ]}
                  value={passwordActual}
                  onChangeText={setPasswordActual}
                  placeholder="Ingresa tu contraseña actual"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showActual}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.showPasswordButton}
                  onPress={() => setShowActual(!showActual)}
                >
                  <Text style={styles.showPasswordText}>
                    {showActual ? "🙈" : "👁️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.passwordActual && <Text style={styles.errorText}>{errors.passwordActual}</Text>}
            </View>

            {/* Nueva Contraseña */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🆕 Nueva Contraseña</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    errors.nuevaPassword && styles.textInputError,
                  ]}
                  value={nuevaPassword}
                  onChangeText={setNuevaPassword}
                  placeholder="Ingresa tu nueva contraseña"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showNueva}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.showPasswordButton}
                  onPress={() => setShowNueva(!showNueva)}
                >
                  <Text style={styles.showPasswordText}>
                    {showNueva ? "🙈" : "👁️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.nuevaPassword && <Text style={styles.errorText}>{errors.nuevaPassword}</Text>}
            </View>

            {/* Confirmar Contraseña */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>✅ Confirmar Nueva Contraseña</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    errors.confirmarPassword && styles.textInputError,
                  ]}
                  value={confirmarPassword}
                  onChangeText={setConfirmarPassword}
                  placeholder="Confirma tu nueva contraseña"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showConfirmar}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.showPasswordButton}
                  onPress={() => setShowConfirmar(!showConfirmar)}
                >
                  <Text style={styles.showPasswordText}>
                    {showConfirmar ? "🙈" : "👁️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.confirmarPassword && <Text style={styles.errorText}>{errors.confirmarPassword}</Text>}
            </View>
          </View>

          {/* Consejos de seguridad */}
          <View style={styles.tipsCard}>
            <Text style={styles.sectionTitle}>💡 Consejos de Seguridad</Text>
            <Text style={styles.tipText}>• Usa al menos 6 caracteres</Text>
            <Text style={styles.tipText}>• Combina letras, números y símbolos</Text>
            <Text style={styles.tipText}>• No uses información personal</Text>
            <Text style={styles.tipText}>• No compartas tu contraseña</Text>
            <Text style={styles.tipText}>• Cámbiala regularmente</Text>
          </View>

          {/* Advertencia de seguridad */}
          <View style={styles.warningCard}>
            <Text style={styles.warningTitle}>⚠️ Importante</Text>
            <Text style={styles.warningText}>
              Después de cambiar tu contraseña, tendrás que volver a iniciar sesión 
              en todos tus dispositivos por seguridad.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#f59e0b",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headerButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },
  saveButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
  },
  saveButtonDisabled: {
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  saveButtonTextDisabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  userInfoCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  avatarSection: {
    alignItems: "center",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
  },
  userNameText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  userRoleText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  formCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 8,
  },
  passwordContainer: {
    position: "relative",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#1e293b",
    backgroundColor: "white",
  },
  passwordInput: {
    paddingRight: 50,
  },
  textInputError: {
    borderColor: "#ef4444",
  },
  showPasswordButton: {
    position: "absolute",
    right: 12,
    top: 12,
    bottom: 12,
    justifyContent: "center",
    alignItems: "center",
    width: 30,
  },
  showPasswordText: {
    fontSize: 18,
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    marginTop: 4,
    fontWeight: "500",
  },
  tipsCard: {
    backgroundColor: "#f0f9ff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#0ea5e9",
  },
  tipText: {
    fontSize: 14,
    color: "#0369a1",
    marginBottom: 4,
    lineHeight: 20,
  },
  warningCard: {
    backgroundColor: "#fef3c7",
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#f59e0b",
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#92400e",
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: "#92400e",
    lineHeight: 20,
  },
});

export default ChangePasswordScreen;