// src/components/navigation/MainTabNavigator.tsx
import React from "react";
import { Text, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { MainTabParamList } from "../../types/navigation/navigation";
import { ROLE_COLORS } from "../../types/entities/user"; // ← USANDO TU ARCHIVO user.ts

// Screens
import DashboardScreen from "../../screens/dashboard/DashboardScreen";
import CalendarScreen from "../../screens/calendar/CalendarScreen";
import AnnouncementsListScreen from "../../screens/announcements/AnnouncementsListScreen";
import ProfileScreen from "../../screens/profile/ProfileScreen";
import MessageStack from "./MessageStack";

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator: React.FC = () => {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  if (!user) return null;

  const primaryColor = ROLE_COLORS[user.tipo];

  const tabBarHeight =
    Platform.OS === "android"
      ? Math.max(70 + insets.bottom, 80)
      : 85 + insets.bottom;

  const paddingBottom =
    Platform.OS === "android"
      ? Math.max(insets.bottom + 10, 20)
      : insets.bottom + 8;

  return (
    <Tab.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: primaryColor,
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: {
          backgroundColor: "white",
          borderTopWidth: 1,
          borderTopColor: "#f1f5f9",
          height: tabBarHeight,
          paddingBottom: paddingBottom,
          paddingTop: 8,
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: Platform.OS === "android" ? 4 : 0,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: "Inicio",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>🏠</Text>
          ),
        }}
      />
      
      <Tab.Screen
        name="Mensajes"
        component={MessageStack}
        options={{
          title: "Mensajes",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>💬</Text>
          ),
        }}
      />
      
      <Tab.Screen
        name="Eventos"
        component={CalendarScreen}
        options={{
          title: "Eventos",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>📅</Text>
          ),
        }}
      />
      
      <Tab.Screen
        name="Anuncios"
        component={AnnouncementsListScreen}
        options={{
          title: "Anuncios",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>📢</Text>
          ),
        }}
      />
      
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          title: "Perfil",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;

