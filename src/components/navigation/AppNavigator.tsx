// src/components/navigation/AppNavigator.tsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../../contexts/AuthContext";
import { NAVIGATION_CONFIG, RootStackParamList } from "../../types/navigation/navigation";

// Screens
import LoadingScreen from "../../components/common/LoadingScreen";
import LoginScreen from "../../screens/auth/LoginScreen";
import MainTabNavigator from "./MainTabNavigator";
import DrawerNavigator from "./DrawerNavigator";
import MessageStack from "./MessageStack";

// Perfil
import EditProfileScreen from '../../screens/profile/EditProfileScreen';
import ChangePasswordScreen from '../../screens/profile/ChangePasswordScreen';
import CreateEditEventScreen from '../../screens/calendar/CreateEditEventScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  console.log("🧭 AppNavigator - Estado actual:", {
    isAuthenticated,
    isLoading,
    userExists: !!user,
    userName: user?.nombre,
    userType: user?.tipo,
  });

  if (isLoading) {
    return (
      <Stack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Loading" component={LoadingScreen} />
      </Stack.Navigator>
    );
  }

  if (!isAuthenticated) {
    return (
      <Stack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
      </Stack.Navigator>
    );
  }

  // Decidir qué navegador usar según el rol
  const MainComponent = () => {
    if (!user) {
      return MainTabNavigator;
    }

    const allowedDrawerItems = NAVIGATION_CONFIG.DRAWER_ITEMS[user.tipo] || [];
    return allowedDrawerItems.length > 0 ? DrawerNavigator : MainTabNavigator;
  };

  return (
    <Stack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
      {/* ✅ USAR MainWithModals según TU navigation.ts */}
      <Stack.Screen name="MainWithModals" component={MainComponent()} />

      {/* 📧 MENSAJERÍA - SOLO las que están en TU RootStackParamList */}
      <Stack.Screen name="Messages" component={MessageStack} />
      <Stack.Screen name="CreateMessage" component={MessageStack} />
      <Stack.Screen name="MessageDetail" component={MessageStack} />

      {/* 👤 PERFIL - SOLO las que están en TU RootStackParamList */}
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen 
        name="ChangePassword" 
        component={ChangePasswordScreen}
        options={{ presentation: 'modal' }}
      />
      {/* CALENDARIO */}
      <Stack.Screen 
        name="CreateEvent" 
        component={CreateEditEventScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;