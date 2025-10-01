// App.tsx - CONFIGURACIÓN MÍNIMA PARA ARRANCAR
import 'react-native-gesture-handler'; // IMPORTANTE: Primera línea
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';

// Contexts (ya los tienes)
import { AuthProvider } from './src/contexts/AuthContext';

// Navigation (vamos a crear uno simple primero)
import AppNavigator from './src/components/navigation/AppNavigator';

const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#6366f1",
    secondary: "#8b5cf6",
  }
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={paperTheme}>
          <AuthProvider>
            <NavigationContainer>
              <AppNavigator />
            </NavigationContainer>
          </AuthProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}