import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {
  
  DrawerContentComponentProps,
} from "@react-navigation/drawer";
import { useAuth } from "../../contexts/AuthContext";
import { ROLE_COLORS, ROLE_ICONS } from "../../types/user"; // ← CORRECTO
import { NAVIGATION_CONFIG } from "../../types/navigation/navigation";
import UserAvatar from "../common/UserAvatar";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const { user } = useAuth();

  if (!user) return null;

  const primaryColor = ROLE_COLORS[user.tipo];
  const roleIcon = ROLE_ICONS[user.tipo];
  const allowedDrawerItems = NAVIGATION_CONFIG.DRAWER_ITEMS[user.tipo] || [];

  const drawerItems = [
    {
      name: "MainTabs",
      label: "📱 Dashboard Principal",
      icon: "🏠",
      always: true,
    },
    {
      name: "Usuarios",
      label: "👥 Gestión de Usuarios",
      icon: "👥",
      allowed: allowedDrawerItems.includes("Usuarios"),
    },
    {
      name: "Cursos",
      label: "📚 Gestión de Cursos",
      icon: "📚",
      allowed: allowedDrawerItems.includes("Cursos"),
    },
    {
      name: "Asistencia",
      label: "📊 Control de Asistencia",
      icon: "📊",
      allowed: allowedDrawerItems.includes("Asistencia"),
    },
  ];

  const handleNavigate = (routeName: string) => {
    props.navigation.navigate(routeName);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: primaryColor }]}>
        <View style={styles.userInfo}>
          <UserAvatar
            name={`${user.nombre} ${user.apellidos}`}
            role={user.tipo}
            size={64}
          />
          <View style={styles.userDetails}>
            <Text style={styles.userName}>
              {user.nombre} {user.apellidos.split(" ")[0]}
            </Text>
            <View style={styles.roleContainer}>
              <Text style={styles.roleIcon}>{roleIcon}</Text>
              <Text style={styles.userRole}>{user.tipo}</Text>
            </View>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <ScrollView style={styles.menuContainer}>
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>🚀 Navegación</Text>

          {drawerItems.map((item) => {
            if (!item.always && !item.allowed) return null;

            const isActive =
              props.state.routeNames[props.state.index] === item.name;

            return (
              <TouchableOpacity
                key={item.name}
                style={[
                  styles.menuItem,
                  isActive && [
                    styles.activeMenuItem,
                    { backgroundColor: `${primaryColor}20` },
                  ],
                ]}
                onPress={() => handleNavigate(item.name)}
                activeOpacity={0.7}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.menuLabel,
                    isActive && [
                      styles.activeMenuLabel,
                      { color: primaryColor },
                    ],
                  ]}
                >
                  {item.label}
                </Text>
                {isActive && (
                  <View
                    style={[
                      styles.activeIndicator,
                      { backgroundColor: primaryColor },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>EDUCANEXO360</Text>
          <Text style={styles.appVersion}>Versión 1.0.0</Text>
          <Text style={styles.appCopyright}>
            © 2024 EDUCANEXO360{"\n"}Todos los derechos reservados
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingTop: 50,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  userDetails: {
    flex: 1,
    marginLeft: spacing.md,
  },
  userName: {
    ...typography.h4,
    color: colors.white,
    fontWeight: "700",
    marginBottom: 4,
  },
  roleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  roleIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  userRole: {
    ...typography.caption,
    color: colors.white,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  userEmail: {
    ...typography.caption,
    color: colors.white,
    opacity: 0.8,
  },
  menuContainer: {
    flex: 1,
    paddingTop: spacing.lg,
  },
  menuSection: {
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    ...typography.overline,
    color: colors.surface.onSurfaceVariant,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.xs,
    position: "relative",
  },
  activeMenuItem: {
    borderRadius: 12,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: spacing.md,
    width: 24,
    textAlign: "center",
  },
  menuLabel: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: "500",
    flex: 1,
  },
  activeMenuLabel: {
    fontWeight: "700",
  },
  activeIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  appInfo: {
    padding: spacing.lg,
    marginTop: spacing.xl,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
  },
  appName: {
    ...typography.h6,
    color: colors.primary,
    fontWeight: "800",
    marginBottom: 4,
  },
  appVersion: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    marginBottom: spacing.sm,
  },
  appCopyright: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
    fontSize: 10,
    lineHeight: 14,
  },
});

export default CustomDrawerContent;