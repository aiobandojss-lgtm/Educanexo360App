import React, { useEffect } from 'react';
//import { View, Text, Button } from 'react-native';
//import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../../contexts/AuthContext';
import LoadingScreen from '../common/LoadingScreen';
import LoginScreen from '../../screens/auth/LoginScreen';

import DashboardScreen from '../../screens/dashboard/DashboardScreen';

/* Dashboard temporal para probar
const DashboardScreen = () => {
  const { logout, user } = useAuth();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0' }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>¡Bienvenido!</Text>
      <Text style={{ fontSize: 18, marginBottom: 10 }}>{user?.nombre} {user?.apellidos}</Text>
      <Text style={{ fontSize: 16, marginBottom: 20 }}>{user?.email}</Text>
      <Button title="Cerrar Sesión" onPress={logout} />
    </View>
  );
};*/

const Stack = createStackNavigator(); // Sin tipos por ahora

const AppNavigator = () => {
  const { user, isLoading, isAuthenticated } = useAuth();
  
  useEffect(() => {
    console.log('🔄 AppNavigator - Estado:', { 
      isAuthenticated, 
      isLoading, 
      userName: user?.nombre 
    });
  }, [isAuthenticated, isLoading, user]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator 
      id={undefined}
      initialRouteName={isAuthenticated ? "Dashboard" : "Login"}
      screenOptions={{ headerShown: false }}
    >
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;