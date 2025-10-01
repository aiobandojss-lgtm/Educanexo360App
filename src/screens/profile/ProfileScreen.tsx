// src/screens/profile/ProfileScreen.tsx - MAPEO CORRECTO BACKEND ↔ FRONTEND
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { UserRole , ROLE_COLORS } from "../../types/entities/user"; // IMPORTANDO DEL ARCHIVO ORIGINAL
import { useAuth } from "../../contexts/AuthContext";

// Tipos de navegación para las pantallas de perfil
type ProfileStackParamList = {
  EditProfile: undefined;
  ChangePassword: undefined;
};

type ProfileScreenNavigationProp = NavigationProp<ProfileStackParamList>;

const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const navigation = useNavigation<ProfileScreenNavigationProp>();

  // Estados para configuraciones
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

  // Si no hay usuario, mostrar loading
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Cargando perfil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // FUNCIONES DE LOGOUT
  const handleLogout = () => {
    console.log("🔥 BOTÓN LOGOUT PRESIONADO");
    setShowLogoutConfirmation(true);
  };

  const confirmLogout = () => {
    console.log("✅ CONFIRMACIÓN DE LOGOUT - EJECUTANDO...");
    setShowLogoutConfirmation(false);
    logout();
  };

  const cancelLogout = () => {
    console.log("❌ LOGOUT CANCELADO");
    setShowLogoutConfirmation(false);
  };

  // NAVEGACIÓN A PANTALLAS DE PERFIL
  const handleEditProfile = () => {
    console.log("📝 EDITAR PERFIL - Navegando a EditProfile");
    try {
      navigation.navigate("EditProfile");
    } catch (error) {
      console.error("❌ Error navegando a EditProfile:", error);
      Alert.alert("Error", "No se pudo abrir la pantalla de edición", [{ text: "OK" }]);
    }
  };

  const handleChangePassword = () => {
    console.log("🔒 CAMBIAR CONTRASEÑA - Navegando a ChangePassword");
    try {
      navigation.navigate("ChangePassword");
    } catch (error) {
      console.error("❌ Error navegando a ChangePassword:", error);
      Alert.alert("Error", "No se pudo abrir la pantalla de cambio de contraseña", [{ text: "OK" }]);
    }
  };

  const handleSupport = () => {
    Alert.alert(
      "Centro de Ayuda",
      "Contacta con el administrador del sistema para obtener soporte técnico.",
      [{ text: "OK" }]
    );
  };

  const handlePrivacy = () => {
    Alert.alert(
      "Política de Privacidad",
      "Visita nuestro sitio web oficial para revisar la política de privacidad.",
      [{ text: "OK" }]
    );
  };

  const handleTerms = () => {
    Alert.alert(
      "Términos y Condiciones",
      "Visita nuestro sitio web oficial para leer los términos de uso.",
      [{ text: "OK" }]
    );
  };

  // FUNCIÓN PARA OBTENER ETIQUETA DEL ROL
  const getRoleLabel = (tipo: UserRole) => {
  const labels: Record<UserRole, string> = {
    ADMIN: "Administrador",
    RECTOR: "Rector",
    COORDINADOR: "Coordinador",
    DOCENTE: "Docente",
    ESTUDIANTE: "Estudiante",
    ACUDIENTE: "Acudiente",
    ADMINISTRATIVO: "Administrativo", // ← AGREGAR ESTA LÍNEA
  };
  return labels[tipo];
};

  const getRoleIcon = (tipo: UserRole) => {
  const icons: Record<UserRole, string> = {
    ADMIN: "👨‍💼",
    RECTOR: "👑",
    COORDINADOR: "📋",
    DOCENTE: "👩‍🏫",
    ESTUDIANTE: "🎓",
    ACUDIENTE: "👨‍👩‍👧‍👦",
    ADMINISTRATIVO: "Administrativo",
  };
  return icons[tipo];
};

  // Función para formatear fecha de creación
  const getMemberSince = () => {
    if (user.createdAt && user.createdAt instanceof Date && !isNaN(user.createdAt.getTime())) {
      return format(user.createdAt, "dd/MM/yyyy", { locale: es });
    }
    return "Fecha no disponible";
  };

  // Componente para ítem de lista
  const ListItem = ({
    icon,
    title,
    description,
    onPress,
    rightComponent,
    iconColor = "#6366f1",
  }: {
    icon: string;
    title: string;
    description: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
    iconColor?: string;
  }) => (
    <TouchableOpacity
      style={styles.listItem}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.listItemLeft}>
        <Text style={[styles.listItemIcon, { color: iconColor }]}>{icon}</Text>
        <View style={styles.listItemContent}>
          <Text style={styles.listItemTitle}>{title}</Text>
          <Text style={styles.listItemDescription}>{description}</Text>
        </View>
      </View>
      {rightComponent && (
        <View style={styles.listItemRight}>{rightComponent}</View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👤 Mi Perfil</Text>
        <Text style={styles.headerSubtitle}>
          Información personal y configuración
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Tarjeta de perfil principal */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: ROLE_COLORS[user.tipo] }, // 🆕 USANDO ROL MAPEADO
              ]}
            >
              <Text style={styles.avatarText}>
                {`${user.nombre.charAt(0)}${user.apellidos.charAt(0)}`.toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.userName}>
                {user.nombre} {user.apellidos}
              </Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <View
                style={[
                  styles.roleChip,
                  { borderColor: ROLE_COLORS[user.tipo] }, // 🆕 USANDO ROL MAPEADO
                ]}
              >
                <Text
                  style={[
                    styles.roleChipText,
                    { color: ROLE_COLORS[user.tipo] }, // 🆕 USANDO ROL MAPEADO
                  ]}
                >
                  {getRoleIcon(user.tipo)} {getRoleLabel(user.tipo)} {/* USANDO ROL ORIGINAL DEL BACKEND */}
                </Text>
              </View>
              {/* Mostrar teléfono si existe */}
              {user.perfil?.telefono && (
                <Text style={styles.userPhone}>
                  📞 {user.perfil.telefono}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Configuración de la cuenta */}
        <View style={styles.settingsCard}>
          <Text style={styles.sectionTitle}>⚙️ Configuración de la Cuenta</Text>

          <ListItem
            icon="🔒"
            title="Cambiar Contraseña"
            description="Actualiza tu contraseña de seguridad"
            onPress={handleChangePassword}
            rightComponent={<Text style={styles.chevron}>›</Text>}
            iconColor="#f59e0b"
          />

          <View style={styles.divider} />

          <ListItem
            icon="✏️"
            title="Editar Perfil"
            description="Modifica tu información personal"
            onPress={handleEditProfile}
            rightComponent={<Text style={styles.chevron}>›</Text>}
            iconColor="#f59e0b"
          />
        </View>

        {/* Configuración de notificaciones */}
        <View style={styles.settingsCard}>
          <Text style={styles.sectionTitle}>🔔 Notificaciones</Text>

          <ListItem
            icon="🔔"
            title="Notificaciones Push"
            description="Recibe notificaciones en tu dispositivo"
            rightComponent={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: "#f1f5f9", true: "#ddd6fe" }}
                thumbColor={notificationsEnabled ? "#6366f1" : "#94a3b8"}
              />
            }
            iconColor="#8b5cf6"
          />

          <View style={styles.divider} />

          <ListItem
            icon="📧"
            title="Notificaciones por Email"
            description="Recibe notificaciones en tu correo"
            rightComponent={
              <Switch
                value={emailNotifications}
                onValueChange={setEmailNotifications}
                trackColor={{ false: "#f1f5f9", true: "#ddd6fe" }}
                thumbColor={emailNotifications ? "#6366f1" : "#94a3b8"}
              />
            }
            iconColor="#8b5cf6"
          />
        </View>

        {/* Soporte y legal */}
        <View style={styles.settingsCard}>
          <Text style={styles.sectionTitle}>🛠️ Soporte y Legal</Text>

          <ListItem
            icon="❓"
            title="Centro de Ayuda"
            description="Obtén ayuda y soporte técnico"
            onPress={handleSupport}
            rightComponent={<Text style={styles.chevron}>›</Text>}
            iconColor="#6b7280"
          />

          <View style={styles.divider} />

          <ListItem
            icon="🛡️"
            title="Política de Privacidad"
            description="Revisa nuestra política de privacidad"
            onPress={handlePrivacy}
            rightComponent={<Text style={styles.chevron}>›</Text>}
            iconColor="#6b7280"
          />

          <View style={styles.divider} />

          <ListItem
            icon="📄"
            title="Términos y Condiciones"
            description="Lee los términos de uso"
            onPress={handleTerms}
            rightComponent={<Text style={styles.chevron}>›</Text>}
            iconColor="#6b7280"
          />
        </View>

        {/* Información de la app */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>ℹ️ Información de la App</Text>

          <ListItem
            icon="ℹ️"
            title="Versión"
            description="EDUCANEXO360 Mobile v1.0.0 (Build 1)"
          />

          <View style={styles.divider} />

          <ListItem
            icon="📅"
            title="Miembro desde"
            description={getMemberSince()}
          />

          <View style={styles.divider} />

          <ListItem
            icon="🏫"
            title="Estado de la cuenta"
            description={user.estado === 'ACTIVO' ? 'Activa' : 'Inactiva'}
            rightComponent={
              <View style={[
                styles.statusBadge,
                { backgroundColor: user.estado === 'ACTIVO' ? '#10b981' : '#ef4444' }
              ]}>
                <Text style={styles.statusText}>
                  {user.estado === 'ACTIVO' ? 'Activa' : 'Inactiva'}
                </Text>
              </View>
            }
          />
        </View>

        {/* CONFIRMACIÓN DE LOGOUT */}
        <View style={styles.logoutContainer}>
          {showLogoutConfirmation && (
            <View style={styles.confirmationCard}>
              <View style={styles.confirmationContent}>
                <Text style={styles.confirmationTitle}>🚪 ¿Cerrar Sesión?</Text>
                <Text style={styles.confirmationText}>
                  ¿Estás seguro de que deseas cerrar sesión?
                </Text>
                <View style={styles.confirmationButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={cancelLogout}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={confirmLogout}
                  >
                    <Text style={styles.confirmButtonText}>Cerrar Sesión</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutButtonText}>🚪 Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>

        {/* Espaciado inferior */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

// Estilos - Sin cambios (manteniendo los mismos del original)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#64748b",
  },
  header: {
    backgroundColor: "#10b981",
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "white",
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "white",
    opacity: 0.9,
    fontWeight: "500",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  profileCard: {
    backgroundColor: "white",
    borderRadius: 20,
    marginBottom: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  profileHeader: {
    flexDirection: "row",
    padding: 20,
    alignItems: "center",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarText: {
    color: "white",
    fontSize: 24,
    fontWeight: "700",
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
  },
  userPhone: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },
  roleChip: {
    alignSelf: "flex-start",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  logoutContainer: {
    marginTop: 24,
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  confirmationCard: {
    backgroundColor: "#fee2e2",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#ef4444",
    marginBottom: 16,
    elevation: 4,
  },
  confirmationContent: {
    padding: 20,
    alignItems: "center",
  },
  confirmationTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ef4444",
    marginBottom: 8,
  },
  confirmationText: {
    fontSize: 14,
    color: "#ef4444",
    textAlign: "center",
    marginBottom: 16,
  },
  confirmationButtons: {
    flexDirection: "row",
    gap: 16,
  },
  cancelButton: {
    backgroundColor: "#6b7280",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  cancelButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  confirmButton: {
    backgroundColor: "#ef4444",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  confirmButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: "center",
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },
  infoCard: {
    backgroundColor: "white",
    borderRadius: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  settingsCard: {
    backgroundColor: "white",
    borderRadius: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: "space-between",
  },
  listItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  listItemIcon: {
    fontSize: 20,
    marginRight: 16,
    width: 24,
    textAlign: "center",
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 2,
  },
  listItemDescription: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 18,
  },
  listItemRight: {
    marginLeft: 16,
  },
  chevron: {
    fontSize: 20,
    color: "#64748b",
    fontWeight: "300",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginHorizontal: 20,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: "white",
    fontWeight: "600",
  },
  bottomSpacing: {
    height: 100,
  },
});

export default ProfileScreen;