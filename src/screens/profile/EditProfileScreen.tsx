// src/screens/profile/EditProfileScreen.tsx - SIMPLE Y SIN BUGS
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

const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, updateUser } = useAuth();
  
  // Estados del formulario - SIMPLE
  const [nombre, setNombre] = useState(user?.nombre || "");
  const [apellidos, setApellidos] = useState(user?.apellidos || "");
  const [email, setEmail] = useState(user?.email || "");
  const [telefono, setTelefono] = useState(user?.perfil?.telefono || "");
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  // Solo admin puede editar email
  const canEditEmail = user?.tipo === "ADMIN";

  // VALIDACIÓN SIMPLE - Solo cuando se necesite
  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
    } else if (nombre.length > 50) {
      newErrors.nombre = "El nombre no puede tener más de 50 caracteres";
    }

    if (!apellidos.trim()) {
      newErrors.apellidos = "Los apellidos son requeridos";
    } else if (apellidos.length > 50) {
      newErrors.apellidos = "Los apellidos no pueden tener más de 50 caracteres";
    }

    if (canEditEmail) {
      if (!email.trim()) {
        newErrors.email = "El email es requerido";
      } else if (!/\S+@\S+\.\S+/.test(email)) {
        newErrors.email = "Email inválido";
      }
    }

    if (telefono && telefono.length > 20) {
      newErrors.telefono = "El teléfono no puede tener más de 20 caracteres";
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

      const updateData: any = {
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        perfil: {
          telefono: telefono.trim(),
        },
      };

      if (canEditEmail) {
        updateData.email = email.trim();
      }

      console.log("📝 Actualizando perfil:", updateData);

      const updatedUser = await authService.updateUser(user._id, updateData);

      console.log("✅ Perfil actualizado:", updatedUser);

      if (updateUser) {
        updateUser(updatedUser);
      }

      Alert.alert(
        "Éxito",
        "Perfil actualizado exitosamente",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      console.error("❌ Error actualizando perfil:", error);
      
      let errorMessage = "Error al actualizar el perfil";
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
    Alert.alert(
      "Cancelar",
      "¿Estás seguro de que quieres cancelar? Se perderán los cambios no guardados.",
      [
        { text: "No", style: "cancel" },
        { text: "Sí, cancelar", style: "destructive", onPress: () => navigation.goBack() },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>← Cancelar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Perfil</Text>
        <TouchableOpacity 
          onPress={handleSave} 
          style={[styles.headerButton, styles.saveButton]}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.saveButtonText}>Guardar</Text>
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
              <View style={[styles.avatar, { backgroundColor: "#6366f1" }]}>
                <Text style={styles.avatarText}>
                  {`${user?.nombre.charAt(0)}${user?.apellidos.charAt(0)}`.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.userRoleText}>
                {user?.tipo} • {user?.estado}
              </Text>
            </View>
          </View>

          {/* Formulario */}
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>📝 Información Personal</Text>
            
            {/* Nombre */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>👤 Nombre</Text>
              <TextInput
                style={[
                  styles.textInput,
                  errors.nombre && styles.textInputError,
                ]}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Ingresa tu nombre"
                placeholderTextColor="#94a3b8"
                autoCapitalize="words"
                autoCorrect={false}
              />
              {errors.nombre && <Text style={styles.errorText}>{errors.nombre}</Text>}
            </View>

            {/* Apellidos */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>👤 Apellidos</Text>
              <TextInput
                style={[
                  styles.textInput,
                  errors.apellidos && styles.textInputError,
                ]}
                value={apellidos}
                onChangeText={setApellidos}
                placeholder="Ingresa tus apellidos"
                placeholderTextColor="#94a3b8"
                autoCapitalize="words"
                autoCorrect={false}
              />
              {errors.apellidos && <Text style={styles.errorText}>{errors.apellidos}</Text>}
            </View>

            {/* Teléfono */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>📞 Teléfono</Text>
              <TextInput
                style={[
                  styles.textInput,
                  errors.telefono && styles.textInputError,
                ]}
                value={telefono}
                onChangeText={setTelefono}
                placeholder="Ingresa tu teléfono"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                autoCorrect={false}
              />
              {errors.telefono && <Text style={styles.errorText}>{errors.telefono}</Text>}
            </View>

            {/* Email */}
            {canEditEmail ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>📧 Email</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    errors.email && styles.textInputError,
                  ]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Ingresa tu email"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
              </View>
            ) : (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>📧 Email</Text>
                <View style={[styles.textInput, styles.textInputDisabled]}>
                  <Text style={styles.disabledText}>{email}</Text>
                </View>
                <Text style={styles.helpText}>
                  Solo los administradores pueden cambiar el email
                </Text>
              </View>
            )}
          </View>

          {/* Información adicional */}
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>ℹ️ Información</Text>
            <Text style={styles.infoText}>
              • Solo puedes editar tu información personal básica
            </Text>
            <Text style={styles.infoText}>
              • Para cambiar tu contraseña, usa la opción específica en el perfil
            </Text>
            {!canEditEmail && (
              <Text style={styles.infoText}>
                • Solo los administradores pueden cambiar el email
              </Text>
            )}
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
    backgroundColor: "#10b981",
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
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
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
    color: "white",
    fontSize: 24,
    fontWeight: "700",
  },
  userRoleText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "600",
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
  textInputError: {
    borderColor: "#ef4444",
  },
  textInputDisabled: {
    backgroundColor: "#f1f5f9",
    color: "#94a3b8",
    justifyContent: "center",
  },
  disabledText: {
    fontSize: 16,
    color: "#94a3b8",
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    marginTop: 4,
    fontWeight: "500",
  },
  helpText: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
    fontStyle: "italic",
  },
  infoCard: {
    backgroundColor: "#e0f2fe",
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#0ea5e9",
  },
  infoText: {
    fontSize: 14,
    color: "#0369a1",
    marginBottom: 4,
    lineHeight: 20,
  },
});

export default EditProfileScreen;