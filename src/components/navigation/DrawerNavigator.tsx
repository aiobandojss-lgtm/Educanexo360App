// src/components/navigation/DrawerNavigator.tsx
import React from "react";
import { Text } from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { useAuth } from "../../contexts/AuthContext";
import {
  DrawerParamList,
  NAVIGATION_CONFIG,
} from "../../types/navigation/navigation";
import { ROLE_COLORS } from "../../types/entities/user";

// Navigators y Screens
import MainTabNavigator from "./MainTabNavigator";
import UsersManagementScreen from "../../screens/users/UsersManagementScreen";
import CoursesScreen from "../../screens/courses/CoursesScreen";
import AttendanceScreen from "../../screens/attendance/AttendanceScreen";

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigator: React.FC = () => {
  const { user } = useAuth();

  if (!user) return <MainTabNavigator />;

  const allowedDrawerItems = NAVIGATION_CONFIG.DRAWER_ITEMS[user.tipo] || [];
  const primaryColor = ROLE_COLORS[user.tipo];

  return (
    <Drawer.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: primaryColor,
        drawerInactiveTintColor: "#64748b",
        drawerStyle: {
          backgroundColor: "white",
          width: 280,
        },
        drawerLabelStyle: {
          fontSize: 15,
          fontWeight: "600",
          marginLeft: -10,
        },
      }}
    >
      {/* Main Tabs - Siempre presente */}
      <Drawer.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{
          title: "Dashboard Principal",
          drawerIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>🏠</Text>
          ),
        }}
      />

      {/* Usuarios - Solo RECTOR y ADMIN */}
      {allowedDrawerItems.includes("Usuarios") && (
        <Drawer.Screen
          name="UsersManagement"
          component={UsersManagementScreen}
          options={{
            title: "Gestión de Usuarios",
            drawerIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>👥</Text>
            ),
          }}
        />
      )}

      {/* Cursos */}
      {allowedDrawerItems.includes("Cursos") && (
        <Drawer.Screen
          name="Cursos"
          component={CoursesScreen}
          options={{
            title: "Gestión de Cursos",
            drawerIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>📚</Text>
            ),
          }}
        />
      )}

      {/* Asistencia */}
      {allowedDrawerItems.includes("Asistencia") && (
        <Drawer.Screen
          name="Asistencia"
          component={AttendanceScreen}
          options={{
            title: "Control de Asistencia",
            drawerIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>📊</Text>
            ),
          }}
        />
      )}
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;