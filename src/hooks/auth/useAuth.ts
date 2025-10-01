import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Alert } from "react-native";

import apiClient from "../../services/api/client";
import { AUTH_ENDPOINTS } from "../../constants/api/endpoints";
import {
  AuthUser,
  AuthState,
  LoginCredentials,
  AuthResponse,
} from "../../types/entities/user";
import {
 // setSecureItem,
  getSecureItem,
  //removeSecureItem,
  setUserData,
  getUserData,
  clearAllStorage,
} from "../../utils/storage/secureStorage";

// Contexto de autenticación
interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthState: () => Promise<void>;
  isLoginLoading: boolean;
  isLogoutLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider de autenticación
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Estados para loading - SIN REACT QUERY
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);

  // Función de login SIN useMutation
  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoginLoading(true);
      
      const response = await apiClient.post<AuthResponse["data"]>(
        AUTH_ENDPOINTS.LOGIN,
        credentials
      );
      
      const authResponse = response as AuthResponse;
      const { token, refreshToken, user } = authResponse.data;

      // Guardar tokens de forma segura
      await apiClient.setAuthTokens(token, refreshToken);
      await setUserData(user);

      // Actualizar estado
      setAuthState({
        user,
        token,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });

      console.log("Login exitoso:", user.nombre);
    } catch (error: any) {
      console.error("Error en login:", error);
      Alert.alert(
        "Error de Autenticación",
        error.message || "Credenciales incorrectas",
        [{ text: "OK" }]
      );
      throw error;
    } finally {
      setIsLoginLoading(false);
    }
  };

  // Función de logout SIN useMutation
  const logout = async (): Promise<void> => {
    try {
      setIsLogoutLoading(true);
      
      try {
        // Intentar logout en el servidor
        await apiClient.post(AUTH_ENDPOINTS.LOGOUT);
      } catch (error) {
        // Si falla, continuar con logout local
        console.warn("Error en logout del servidor:", error);
      }

      await performLogout();
    } catch (error) {
      console.error("Error durante logout:", error);
      // Aunque falle, hacer logout local
      await performLogout();
    } finally {
      setIsLogoutLoading(false);
    }
  };

  // Función auxiliar para logout completo
  const performLogout = async () => {
    try {
      // Limpiar almacenamiento
      await clearAllStorage();

      // Actualizar estado
      setAuthState({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      });

      console.log("Logout completado");
    } catch (error) {
      console.error("Error durante logout:", error);
    }
  };

  // Verificar estado de autenticación al iniciar
  const checkAuthState = async () => {
    try {
      setAuthState((prev) => ({ ...prev, isLoading: true }));

      // Verificar si hay tokens guardados
      const token = await getSecureItem("accessToken");
      const refreshToken = await getSecureItem("refreshToken");
      const userData = await getUserData<AuthUser>();

      if (token && refreshToken && userData) {
        // Verificar si el token es válido
        try {
          const response = await apiClient.get("/auth/verify-token");

          if (response.success) {
            // Token válido, restaurar sesión
            setAuthState({
              user: userData,
              token,
              refreshToken,
              isAuthenticated: true,
              isLoading: false,
            });
            console.log("Sesión restaurada para:", userData.nombre);
            return;
          }
        } catch (error) {
          console.log("Token inválido, limpiando sesión");
        }
      }

      // No hay sesión válida
      await clearAllStorage();
      setAuthState({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error("Error verificando estado de auth:", error);
      setAuthState({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  // Verificar estado al montar el componente
  useEffect(() => {
    checkAuthState();
  }, []); // Solo al montar, sin dependencias

  const contextValue: AuthContextType = {
    ...authState,
    login,
    logout,
    checkAuthState,
    isLoginLoading,
    isLogoutLoading,
  };

  return React.createElement(
    AuthContext.Provider,
    { value: contextValue },
    children
  );
}

// Hook para usar autenticación
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}

// Hook para obtener solo el usuario actual
export function useCurrentUser(): AuthUser | null {
  const { user } = useAuth();
  return user;
}

// Hook para verificar roles
export function useHasRole(roles: string | string[]): boolean {
  const { user } = useAuth();

  if (!user) return false;

  if (typeof roles === "string") {
    return user.tipo === roles;
  }

  return roles.includes(user.tipo);
}

// Hook para verificar si es admin
export function useIsAdmin(): boolean {
  return useHasRole(["ADMIN", "RECTOR", "COORDINADOR"]);
}

// Hook para verificar si es docente
export function useIsTeacher(): boolean {
  return useHasRole("DOCENTE");
}

// Hook para verificar si es estudiante
export function useIsStudent(): boolean {
  return useHasRole("ESTUDIANTE");
}

// Hook para verificar si es acudiente
export function useIsParent(): boolean {
  return useHasRole("ACUDIENTE");
}

export default useAuth;