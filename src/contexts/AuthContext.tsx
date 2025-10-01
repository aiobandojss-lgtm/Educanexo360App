// src/contexts/AuthContext.tsx - CORREGIDO CON CLAVE CORRECTA
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService, User } from '../services/auth/authService';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  updateUser: (updatedUser: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ✅ CONSTANTE PARA LA CLAVE DEL TOKEN
const TOKEN_KEY = '@educanexo360_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ✅ FUNCIÓN DE DEBUG MEJORADA
  const debugTokenState = async () => {
    try {
      console.log('🔍 =================================');
      console.log('🔍 AuthContext - DEBUG TOKEN STATE');
      console.log('🔍 =================================');
      
      // Verificar token con la clave correcta
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      console.log('🔑 AuthContext - Token principal:', token ? '✅ Existe' : '❌ No existe');
      
      if (token) {
        console.log('🔑 Token length:', token.length);
        console.log('🔑 Token preview:', token.substring(0, 50) + '...');
        console.log('🔑 Token starts with Bearer:', token.startsWith('Bearer'));
      }
      
      // Verificar todas las claves en AsyncStorage
      const allKeys = await AsyncStorage.getAllKeys();
      console.log('📋 AsyncStorage - Todas las claves:', allKeys);
      
      // Buscar claves relacionadas con auth
      const authKeys = allKeys.filter(key => 
        key.toLowerCase().includes('auth') || 
        key.toLowerCase().includes('token') ||
        key.toLowerCase().includes('user')
      );
      console.log('🔑 AsyncStorage - Claves de auth encontradas:', authKeys);
      
      // Verificar cada clave relacionada
      for (const key of authKeys) {
        const value = await AsyncStorage.getItem(key);
        console.log(`🔑 ${key}:`, value ? `EXISTS (${value.length} chars) - ${value.substring(0, 30)}...` : 'NULL');
      }
      
      // Verificar otras posibles claves (legacy)
      const legacyKeys = ['authToken', 'token', 'userToken'];
      for (const key of legacyKeys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          console.log(`🔑 LEGACY ${key}:`, `EXISTS (${value.length} chars)`);
        }
      }
      
      console.log('🔍 =================================');
      
    } catch (error) {
      console.error('❌ Error en debug token:', error);
    }
  };

  // Verificar estado de autenticación al inicio
  useEffect(() => {
  checkAuthState();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Este warning es seguro de ignorar aquí

  const checkAuthState = async () => {
    try {
      console.log('🔍 AuthContext - Verificando estado de autenticación...');
      setIsLoading(true);

      // ✅ LLAMAR DEBUG AQUÍ
      await debugTokenState();

      // Verificar si hay token y usuario válidos
      const isAuth = await authService.isAuthenticated();
      
      if (isAuth) {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          console.log('✅ AuthContext - Usuario autenticado:', currentUser.nombre);
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
          console.log('⚠️ AuthContext - Token presente pero sin usuario');
          await authService.logout(); // Limpiar estado inconsistente
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        console.log('❌ AuthContext - No autenticado');
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('❌ AuthContext - Error verificando autenticación:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      console.log('🔐 AuthContext - Iniciando login...');
      setIsLoading(true);

      const result = await authService.login(email, password);
      
      if (result.success && result.user) {
        console.log('✅ AuthContext - Login exitoso');
        setUser(result.user);
        setIsAuthenticated(true);
        
        // ✅ DEBUG DESPUÉS DEL LOGIN
        console.log('🔍 AuthContext - Debug DESPUÉS del login:');
        await debugTokenState();
        
        // Debug del estado después del login
        await authService.debugAuthState();
        
        return true;
      } else {
        console.log('❌ AuthContext - Login fallido:', result.message);
        setUser(null);
        setIsAuthenticated(false);
        return false;
      }
    } catch (error) {
      console.error('❌ AuthContext - Error en login:', error);
      setUser(null);
      setIsAuthenticated(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      console.log('🚪 AuthContext - Cerrando sesión...');
      setIsLoading(true);

      await authService.logout();
      
      setUser(null);
      setIsAuthenticated(false);
      
      console.log('✅ AuthContext - Sesión cerrada');
      
      // ✅ DEBUG DESPUÉS DEL LOGOUT
      await debugTokenState();
      
    } catch (error) {
      console.error('❌ AuthContext - Error en logout:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAuth = async (): Promise<void> => {
    console.log('🔄 AuthContext - Refrescando autenticación...');
    await checkAuthState();
  };

  // Método para actualizar usuario
  const updateUser = async (updatedUser: User): Promise<void> => {
    try {
      console.log('📝 AuthContext - Actualizando usuario:', updatedUser.nombre);
      
      // Actualizar estado local
      setUser(updatedUser);
      
      // Actualizar en storage
      await authService.updateUserInStorage(updatedUser);
      
      console.log('✅ AuthContext - Usuario actualizado en contexto y storage');
    } catch (error) {
      console.error('❌ AuthContext - Error actualizando usuario:', error);
      throw error;
    }
  };

  // Debug del estado cuando cambia
  useEffect(() => {
    console.log('📊 AuthContext - Estado actualizado:', {
      hasUser: !!user,
      userName: user?.nombre,
      userType: user?.tipo,
      isAuthenticated,
      isLoading
    });
  }, [user, isAuthenticated, isLoading]);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    refreshAuth,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};