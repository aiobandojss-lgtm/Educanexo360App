import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
//import { LinearGradient } from "expo-linear-gradient";
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { ROLE_COLORS, ROLE_ICONS } from "../../types/entities/user";
import { NAVIGATION_CONFIG } from "../../types/navigation/navigation";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { dashboardService } from "../../services/dashboard/dashboardService";


// Interfaces para los datos reales
interface DashboardStats {
  mensajesSinLeer: number;
  eventosProximos: number;
  anunciosRecientes: number;
}

interface EscuelaInfo {
  _id: string;
  nombre: string;
  codigo: string;
}

const DashboardScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [menuButtonPressed, setMenuButtonPressed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [stats, setStats] = useState<DashboardStats>({
    mensajesSinLeer: 0,
    eventosProximos: 0,
    anunciosRecientes: 0,
  });
  const [escuela, setEscuela] = useState<EscuelaInfo | null>(null);

  // MOVER loadDashboardData AQUÍ con useCallback
  const loadDashboardData = useCallback(async (fromRefresh = false) => {
    if (!user) return; // Verificación dentro de la función
    
    try {
      console.log(`\n🚀 ===== CARGA DE DASHBOARD =====`);
      console.log(`📱 Origen: ${fromRefresh ? 'PULL TO REFRESH' : 'CARGA INICIAL'}`);
      console.log(`👤 Usuario: ${user.nombre} (${user.tipo})`);
      
      const statsData = await dashboardService.getDashboardStats();
      setStats(statsData);

      if (user.escuelaId) {
        try {
          const escuelaData = await dashboardService.getEscuelaInfo(user.escuelaId);
          if (escuelaData) {
            setEscuela(escuelaData);
          }
        } catch (escuelaError) {
          console.log("⚠️ Error cargando escuela:", escuelaError);
        }
      }
    } catch (error) {
      console.error("❌ Error cargando dashboard:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user]);

  // Cargar datos al montar el componente
  useEffect(() => {
    loadDashboardData(false);
  }, [loadDashboardData]);

  if (!user) return null;
  
    // Normalizar el tipo de usuario para evitar problemas de mayúsculas/minúsculas
  const userType = user.tipo?.toUpperCase().trim() || "";
  const primaryColor = ROLE_COLORS[userType] || ROLE_COLORS[user.tipo] || colors.primary;
  const roleIcon = ROLE_ICONS[userType] || ROLE_ICONS[user.tipo] || "👤";
  const allowedDrawerItems = NAVIGATION_CONFIG.DRAWER_ITEMS[userType] || NAVIGATION_CONFIG.DRAWER_ITEMS[user.tipo] || [];
  const hasDrawerAccess = allowedDrawerItems.length > 0;


  // Handle refresh
  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData(true);
  };

  // Obtener saludo según la hora
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días,";
    if (hour < 18) return "Buenas tardes,";
    return "Buenas noches,";
  };

  const handleMenuPress = () => {
    setMenuButtonPressed(true);
    navigation.dispatch(DrawerActions.openDrawer());
    setTimeout(() => setMenuButtonPressed(false), 200);
  };

  // Navigation handlers
  const handleCreateMessage = () => {
    Alert.alert("💬 Crear Mensaje", "Esta función estará disponible próximamente.");
  };

  const handleCreateAnnouncement = () => {
    Alert.alert("📢 Crear Anuncio", "Esta función estará disponible próximamente.");
  };

  const handleCreateAttendance = () => {
    Alert.alert("📊 Registrar Asistencia", "Esta función estará disponible próximamente.");
  };

  const handleNavigateToDrawer = (screen: string) => {
    Alert.alert("🔧 En Desarrollo", `La pantalla "${screen}" estará disponible próximamente.`);
  };

  // Determinar qué botones "Crear Nuevo" mostrar según el rol
  const getCreateButtons = () => {
    const buttons = [];
    
    // Usar el userType normalizado
    const rolesAdministrativos = ["RECTOR", "ADMIN", "ADMINISTRATIVO", "DOCENTE", "COORDINADOR"];
    const showAllButtons = rolesAdministrativos.includes(userType);

    if (showAllButtons) {
      buttons.push(
        {
          icon: "💬",
          text: "Nuevo Mensaje",
          color: primaryColor,
          onPress: handleCreateMessage,
        },
        {
          icon: "📢",
          text: "Nuevo Anuncio",
          color: colors.warning,
          onPress: handleCreateAnnouncement,
        },
        {
          icon: "📊",
          text: "Registrar Asistencia",
          color: colors.success,
          onPress: handleCreateAttendance,
        }
      );
    } else {
      // Solo el botón de mensaje para otros roles
      buttons.push({
        icon: "💬",
        text: "Nuevo Mensaje",
        color: primaryColor,
        onPress: handleCreateMessage,
      });
    }

    return buttons;
  };

  const createButtons = getCreateButtons();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            title="Actualizando..."
            titleColor={colors.primary}
          />
        }
      >
        {/* Header con gradiente */}
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          style={styles.header}
        >
          {/* Botón Hamburguesa */}
          {hasDrawerAccess && (
            <TouchableOpacity
              style={[
                styles.hamburgerButton,
                menuButtonPressed && styles.hamburgerButtonPressed,
              ]}
              onPress={handleMenuPress}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["rgba(255,255,255,0.25)", "rgba(255,255,255,0.1)"]}
                style={styles.hamburgerGradient}
              >
                <View style={styles.hamburgerLines}>
                  <View style={[styles.hamburgerLine, styles.hamburgerLine1]} />
                  <View style={[styles.hamburgerLine, styles.hamburgerLine2]} />
                  <View style={[styles.hamburgerLine, styles.hamburgerLine3]} />
                </View>
              </LinearGradient>
              <View style={styles.rippleEffect} />
            </TouchableOpacity>
          )}

          <View style={styles.headerContent}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>
              {user.nombre} {user.apellidos.split(" ")[0]}
            </Text>
            <View style={styles.roleContainer}>
              <Text style={styles.roleIcon}>{roleIcon}</Text>
              <Text style={styles.userRole}>
                {userType} • {escuela?.nombre || "EducaNexo360"}
              </Text>
            </View>
          </View>

          <View style={styles.headerDecorations}>
            <View style={[styles.decoration, styles.decoration1]} />
            <View style={[styles.decoration, styles.decoration2]} />
            <View style={[styles.decoration, styles.decoration3]} />
          </View>
        </LinearGradient>

        {/* Stats Grid - LOGO + 3 MÉTRICAS REALES */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            {/* LOGO EDUCANEXO360 */}
            <TouchableOpacity style={styles.logoCard} activeOpacity={0.9}>
              <LinearGradient
                colors={["rgba(255,255,255,0.95)", "rgba(255,255,255,0.85)"]}
                style={styles.logoCardGradient}
              >
                <View style={styles.logoTextContainer}>
                  <Text style={styles.logoE360}>E360</Text>
                </View>
                <Text style={styles.logoText}>EDUCANEXO360</Text>
                <Text style={styles.logoSlogan}>Tu colegio en tus manos</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* MENSAJES SIN LEER */}
            <TouchableOpacity 
              style={styles.statCard} 
              activeOpacity={0.9}
              onPress={() => {
                Alert.alert("💬 Mensajes", `Tienes ${stats.mensajesSinLeer} mensajes sin leer`);
              }}
            >
              <LinearGradient
                colors={stats.mensajesSinLeer > 0 ? 
                  ["rgba(99, 102, 241, 0.9)", "rgba(99, 102, 241, 0.7)"] :
                  ["rgba(255,255,255,0.9)", "rgba(255,255,255,0.7)"]
                }
                style={styles.statCardGradient}
              >
                <Text style={[
                  styles.statNumber, 
                  { color: stats.mensajesSinLeer > 0 ? colors.white : colors.primary }
                ]}>
                  {isLoading ? "..." : stats.mensajesSinLeer}
                </Text>
                <Text style={[
                  styles.statLabel,
                  { color: stats.mensajesSinLeer > 0 ? colors.white : colors.surface.onSurfaceVariant }
                ]}>
                  MENSAJES SIN LEER
                </Text>
                <Text style={styles.statIcon}>💬</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            {/* ANUNCIOS RECIENTES */}
            <TouchableOpacity 
              style={styles.statCard} 
              activeOpacity={0.9}
              onPress={() => {
                Alert.alert("📢 Anuncios", `Hay ${stats.anunciosRecientes} anuncios recientes`);
              }}
            >
              <LinearGradient
                colors={stats.anunciosRecientes > 0 ?
                  ["rgba(16, 185, 129, 0.9)", "rgba(16, 185, 129, 0.7)"] :
                  ["rgba(255,255,255,0.9)", "rgba(255,255,255,0.7)"]
                }
                style={styles.statCardGradient}
              >
                <Text style={[
                  styles.statNumber, 
                  { color: stats.anunciosRecientes > 0 ? colors.white : colors.success }
                ]}>
                  {isLoading ? "..." : stats.anunciosRecientes}
                </Text>
                <Text style={[
                  styles.statLabel,
                  { color: stats.anunciosRecientes > 0 ? colors.white : colors.surface.onSurfaceVariant }
                ]}>
                  ANUNCIOS RECIENTES
                </Text>
                <Text style={styles.statIcon}>📢</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* EVENTOS PRÓXIMOS */}
            <TouchableOpacity 
              style={styles.statCard} 
              activeOpacity={0.9}
              onPress={() => {
                Alert.alert("📅 Eventos", `Hay ${stats.eventosProximos} eventos próximos`);
              }}
            >
              <LinearGradient
                colors={stats.eventosProximos > 0 ?
                  ["rgba(139, 92, 246, 0.9)", "rgba(139, 92, 246, 0.7)"] :
                  ["rgba(255,255,255,0.9)", "rgba(255,255,255,0.7)"]
                }
                style={styles.statCardGradient}
              >
                <Text style={[
                  styles.statNumber, 
                  { color: stats.eventosProximos > 0 ? colors.white : colors.secondary }
                ]}>
                  {isLoading ? "..." : stats.eventosProximos}
                </Text>
                <Text style={[
                  styles.statLabel,
                  { color: stats.eventosProximos > 0 ? colors.white : colors.surface.onSurfaceVariant }
                ]}>
                  EVENTOS PRÓXIMOS
                </Text>
                <Text style={styles.statIcon}>📅</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Create Actions */}
        <View style={styles.createActionsSection}>
          <Text style={styles.createActionsTitle}>✨ Crear Nuevo</Text>
          <View style={styles.createActionsGrid}>
            {createButtons.map((button, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.createActionCard,
                  { backgroundColor: button.color },
                ]}
                onPress={button.onPress}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"]}
                  style={styles.createActionGradient}
                >
                  <Text style={styles.createActionIcon}>{button.icon}</Text>
                  <Text style={styles.createActionText}>{button.text}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions para roles administrativos */}
        {hasDrawerAccess && (
          <View style={styles.quickActionsSection}>
            <Text style={styles.quickActionsTitle}>⚡ Acceso Rápido</Text>
            <View style={styles.quickActionsGrid}>
              {allowedDrawerItems.includes("Usuarios") && (
                <TouchableOpacity
                  style={styles.quickActionCard}
                  onPress={() => handleNavigateToDrawer("Usuarios")}
                  activeOpacity={0.8}
                >
                  <Text style={styles.quickActionIcon}>👥</Text>
                  <Text style={styles.quickActionText}>Usuarios</Text>
                </TouchableOpacity>
              )}
              {allowedDrawerItems.includes("Cursos") && (
                <TouchableOpacity
                  style={styles.quickActionCard}
                  onPress={() => handleNavigateToDrawer("Cursos")}
                  activeOpacity={0.8}
                >
                  <Text style={styles.quickActionIcon}>📚</Text>
                  <Text style={styles.quickActionText}>Cursos</Text>
                </TouchableOpacity>
              )}
              {allowedDrawerItems.includes("Asistencia") && (
                <TouchableOpacity
                  style={styles.quickActionCard}
                  onPress={() => handleNavigateToDrawer("Asistencia")}
                  activeOpacity={0.8}
                >
                  <Text style={styles.quickActionIcon}>📊</Text>
                  <Text style={styles.quickActionText}>Asistencia</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  bottomSpacing: {
    height: 50,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: spacing.lg,
    position: "relative",
    overflow: "hidden",
  },
  hamburgerButton: {
    position: "absolute",
    top: 60 + spacing.sm,
    left: spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    zIndex: 10,
    overflow: "hidden",
  },
  hamburgerButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  hamburgerGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  hamburgerLines: {
    width: 18,
    height: 12,
    justifyContent: "space-between",
  },
  hamburgerLine: {
    height: 2,
    backgroundColor: "white",
    borderRadius: 1,
  },
  hamburgerLine1: {
    width: 18,
  },
  hamburgerLine2: {
    width: 14,
  },
  hamburgerLine3: {
    width: 16,
  },
  rippleEffect: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  headerContent: {
    alignItems: "center",
    marginTop: spacing.lg,
  },
  greeting: {
    ...typography.welcomeText,
    color: colors.white,
    marginBottom: 6,
  },
  userName: {
    ...typography.userName,
    color: colors.white,
    marginBottom: 8,
    textAlign: "center",
  },
  roleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  roleIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  userRole: {
    ...typography.userRole,
    color: colors.white,
  },
  headerDecorations: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  decoration: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 50,
  },
  decoration1: {
    width: 100,
    height: 100,
    top: -20,
    right: -30,
  },
  decoration2: {
    width: 60,
    height: 60,
    bottom: 20,
    left: -20,
  },
  decoration3: {
    width: 40,
    height: 40,
    top: 60,
    left: 60,
  },
  statsContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: -16,
    marginBottom: spacing.xl,
    zIndex: 2,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  logoCard: {
    width: "48%",
    marginRight: "4%",
    marginBottom: spacing.md,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  logoCardGradient: {
    padding: spacing.md,
    alignItems: "center",
    minHeight: 120,
    justifyContent: "center",
  },
  logoTextContainer: {
    width: 50,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  logoE360: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.white,
  },
  logoText: {
    fontSize: 8,
    fontWeight: "800",
    color: colors.primary,
    textAlign: "center",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  logoSlogan: {
    fontSize: 6,
    fontWeight: "600",
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
    lineHeight: 8,
  },
  statCard: {
    width: "48%",
    marginRight: "4%",
    marginBottom: spacing.md,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  statCardGradient: {
    padding: spacing.lg,
    alignItems: "center",
    minHeight: 120,
    justifyContent: "center",
    position: "relative",
  },
  statNumber: {
    ...typography.statNumber,
    marginBottom: 8,
    fontSize: 32,
  },
  statLabel: {
    ...typography.statLabel,
    fontSize: 10,
    textAlign: "center",
  },
  statIcon: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    fontSize: 20,
    opacity: 0.3,
  },
  createActionsSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  createActionsTitle: {
    ...typography.sectionTitle,
    color: colors.surface.onSurface,
    marginBottom: spacing.md,
  },
  createActionsGrid: {
    gap: spacing.md,
  },
  createActionCard: {
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  createActionGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
  },
  createActionIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  createActionText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: "700",
    flex: 1,
  },
  quickActionsSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  quickActionsTitle: {
    ...typography.sectionTitle,
    color: colors.surface.onSurface,
    marginBottom: spacing.md,
  },
  quickActionsGrid: {
    flexDirection: "row",
    gap: spacing.md,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.surface.secondary,
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quickActionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  quickActionText: {
    ...typography.caption,
    color: colors.surface.onSurface,
    fontWeight: "600",
  },
});

export default DashboardScreen;