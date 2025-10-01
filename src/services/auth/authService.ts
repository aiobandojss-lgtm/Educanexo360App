import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosInstance } from "axios";
import { API_CONFIG, ENDPOINTS } from "../../config/api";
//import * as SecureStore from "expo-secure-store";

export interface User {
  _id: string;
  nombre: string;
  apellidos: string;
  email: string;
  tipo: "ADMIN" | "RECTOR" | "COORDINADOR" | "DOCENTE" | "ESTUDIANTE" | "ACUDIENTE";
  estado: "ACTIVO" | "INACTIVO" | "PENDIENTE";
  escuelaId?: string;
  info_academica?: any;
  perfil?: any;
  permisos?: any[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  refreshToken?: string;
  message?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class AuthService {
  private readonly TOKEN_KEY = "@educanexo360_token";
  private readonly REFRESH_TOKEN_KEY = "@educanexo360_refreshToken";
  private readonly USER_KEY = "@educanexo360_user";
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: API_CONFIG.HEADERS,
    });

    this.axiosInstance.interceptors.request.use(
      async (config) => {
        const token = await this.getStoredToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log("📤 Request con token:", config.method?.toUpperCase(), config.url);
        } else {
          console.log("📤 Request SIN token:", config.method?.toUpperCase(), config.url);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      console.log("🔐 Iniciando login para:", email);
      console.log("🔗 URL:", API_CONFIG.BASE_URL + ENDPOINTS.AUTH.LOGIN);

      const response = await this.axiosInstance.post<
        ApiResponse<{
          tokens: {
            access: { token: string; expires: string };
            refresh: { token: string; expires: string };
          };
          user: User;
        }>
      >(
        ENDPOINTS.AUTH.LOGIN,
        { email, password },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Respuesta del login:", response.data);

      if (response.data.success && response.data.data) {
        const { tokens, user } = response.data.data;

        // Extraer tokens del formato correcto de tu backend
        const accessToken = tokens.access.token;
        const refreshToken = tokens.refresh.token;

        console.log("🔑 Tokens extraídos:");
        console.log("   - Access token:", accessToken ? "SÍ" : "NO");
        console.log("   - Refresh token:", refreshToken ? "SÍ" : "NO");
        console.log("👤 Usuario extraído:", user.nombre, user.apellidos);

        // Guardar tokens - IMPORTANTE: Verificar que sean los correctos
        console.log("🔐 Guardando tokens:");
        console.log("   - Access token length:", accessToken.length);
        console.log("   - Access token preview:", accessToken.substring(0, 50) + "...");
        console.log("   - Refresh token exists:", !!refreshToken);
        
        // Guardar en AMBOS lugares para asegurar compatibilidad
        try {
          // Guardar en SecureStore
          await AsyncStorage.setItem("@educanexo360_token", accessToken);
          await AsyncStorage.setItem("refreshToken", refreshToken);
          console.log("✅ Tokens guardados en SecureStore");
          
          // TAMBIÉN guardar en AsyncStorage como backup
          await AsyncStorage.setItem(this.TOKEN_KEY, accessToken);
          await AsyncStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
          console.log("✅ Tokens también guardados en AsyncStorage");
        } catch (error) {
          console.error("❌ Error guardando tokens:", error);
          // Intentar solo AsyncStorage si todo falla
          try {
            await AsyncStorage.setItem(this.TOKEN_KEY, accessToken);
            await AsyncStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
            console.log("✅ Tokens guardados solo en AsyncStorage");
          } catch (asyncError) {
            console.error("❌ Error crítico guardando tokens:", asyncError);
          }
        }

        // Guardar usuario en AsyncStorage
        await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(user));
        console.log("✅ Usuario guardado en AsyncStorage");

        // Verificar que se guardó correctamente
        const verifyToken = await this.getStoredToken();
        const verifyUser = await this.getCurrentUser();
        console.log("🔍 Verificación:");
        console.log("   - Token recuperado:", verifyToken ? "SÍ" : "NO");
        console.log("   - Usuario recuperado:", verifyUser ? "SÍ" : "NO");

        return {
          success: true,
          user,
          token: accessToken,
          refreshToken: refreshToken,
        };
      } else {
        console.warn("⚠️ Login fallido:", response.data.message);
        return {
          success: false,
          message: response.data.message || "Credenciales incorrectas",
        };
      }
    } catch (error: any) {
      console.error("❌ Error completo en login:", error);

      let message = "Error al iniciar sesión";

      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }

      return {
        success: false,
        message,
      };
    }
  }

  async logout(): Promise<void> {
    try {
      console.log("🚪 Cerrando sesión...");
      
      // Limpiar SecureStore
      try {
        await AsyncStorage.removeItem("@educanexo360_token");
        await AsyncStorage.removeItem("refreshToken");
        console.log("✅ Tokens eliminados de SecureStore");
      } catch (error) {
        console.log("⚠️ Error limpiando SecureStore");
      }

      // Limpiar AsyncStorage
      await AsyncStorage.multiRemove([
        this.TOKEN_KEY,
        this.REFRESH_TOKEN_KEY,
        this.USER_KEY,
      ]);
      console.log("✅ Datos eliminados de AsyncStorage");
    } catch (error) {
      console.error("❌ Error en logout:", error);
    }
  }

  // NUEVO: Actualizar usuario
  async updateUser(userId: string, userData: {
    nombre?: string;
    apellidos?: string;
    email?: string;
    perfil?: {
      telefono?: string;
    };
  }): Promise<User> {
    try {
      console.log("📝 Actualizando usuario:", userId, userData);

      const response = await this.axiosInstance.put<ApiResponse<User>>(
        `/usuarios/${userId}`,
        userData
      );

      console.log("✅ Usuario actualizado:", response.data);

      if (response.data.success && response.data.data) {
        const updatedUser = response.data.data;
        
        // Actualizar usuario en storage
        await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
        console.log("✅ Usuario actualizado en storage");

        return updatedUser;
      } else {
        throw new Error(response.data.message || "Error actualizando usuario");
      }
    } catch (error: any) {
      console.error("❌ Error actualizando usuario:", error);
      throw error;
    }
  }

  // NUEVO: Cambiar contraseña
  async changePassword(userId: string, passwords: {
    passwordActual: string;
    nuevaPassword: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      console.log("🔒 Cambiando contraseña para usuario:", userId);

      const response = await this.axiosInstance.post<ApiResponse>(
        `/usuarios/${userId}/cambiar-password`,
        passwords
      );

      console.log("✅ Contraseña cambiada:", response.data);

      if (response.data.success) {
        return {
          success: true,
          message: response.data.message || "Contraseña actualizada exitosamente",
        };
      } else {
        throw new Error(response.data.message || "Error cambiando contraseña");
      }
    } catch (error: any) {
      console.error("❌ Error cambiando contraseña:", error);
      throw error;
    }
  }

  async getStoredToken(): Promise<string | null> {
    try {
      console.log("🔍 Buscando token almacenado...");
      
      // Intentar SecureStore primero
      let tokenFromSecure: string | null = null;
      try {
        tokenFromSecure = await AsyncStorage.getItem("@educanexo360_token"); 
        if (tokenFromSecure) {
          console.log("✅ Token encontrado en SecureStore:", tokenFromSecure.substring(0, 20) + "...");
        }
      } catch (secureError) {
        console.log("⚠️ Error leyendo SecureStore:", secureError);
      }
      
      // Intentar AsyncStorage
      let tokenFromAsync: string | null = null;
      try {
        tokenFromAsync = await AsyncStorage.getItem(this.TOKEN_KEY);
        if (tokenFromAsync) {
          console.log("✅ Token encontrado en AsyncStorage:", tokenFromAsync.substring(0, 20) + "...");
        }
      } catch (asyncError) {
        console.log("⚠️ Error leyendo AsyncStorage:", asyncError);
      }
      
      // Usar el token que esté disponible (preferir SecureStore)
      const token = tokenFromSecure || tokenFromAsync;
      
      if (token) {
        console.log("🔑 Token final recuperado:");
        console.log("   - Longitud:", token.length);
        console.log("   - Preview:", token.substring(0, 30) + "...");
        console.log("   - Termina con:", "..." + token.substring(token.length - 10));
        
        // Verificar que el token parece válido (JWT tiene 3 partes separadas por puntos)
        const parts = token.split('.');
        if (parts.length !== 3) {
          console.log("⚠️ Token parece inválido - no tiene 3 partes");
          console.log("   - Partes encontradas:", parts.length);
        }
      } else {
        console.log("❌ No se encontró ningún token");
      }
      
      return token;
    } catch (error) {
      console.log("❌ Error crítico obteniendo token:", error);
      return null;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const userString = await AsyncStorage.getItem(this.USER_KEY);
      if (userString) {
        const user = JSON.parse(userString);
        console.log("👤 Usuario recuperado del storage:", user.nombre);
        return user;
      }
      console.log("⚠️ No hay usuario en storage");
      return null;
    } catch (error) {
      console.log("❌ Error obteniendo usuario:", error);
      return null;
    }
  }

  // NUEVO: Actualizar usuario en storage (para uso del contexto)
  async updateUserInStorage(updatedUser: User): Promise<void> {
    try {
      await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
      console.log("✅ Usuario actualizado en storage local");
    } catch (error) {
      console.error("❌ Error actualizando usuario en storage:", error);
    }
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getStoredToken();
    const user = await this.getCurrentUser();
    
    const isAuth = !!(token && user);
    console.log("🔍 ¿Está autenticado?", isAuth ? "SÍ" : "NO");
    console.log("   - Token:", token ? "SÍ" : "NO");
    console.log("   - Usuario:", user ? "SÍ" : "NO");
    
    return isAuth;
  }

  async refreshToken(): Promise<boolean> {
    try {
      console.log("🔄 Intentando refrescar token...");
      
      const refreshToken = await AsyncStorage.getItem("refreshToken") || 
                          await AsyncStorage.getItem(this.REFRESH_TOKEN_KEY);
      
      if (!refreshToken) {
        console.log("❌ No hay refresh token");
        return false;
      }

      // TODO: Implementar refresh token con tu backend
      // const response = await this.axiosInstance.post(ENDPOINTS.AUTH.REFRESH_TOKEN, {
      //   refreshToken
      // });

      console.log("⚠️ Refresh token no implementado aún");
      return false;
    } catch (error) {
      console.log("❌ Error refrescando token:", error);
      return false;
    }
  }

  async clearTokens(): Promise<void> {
    await this.logout();
  }

  getTestCredentials() {
    return [
      { email: "admin@colegio.edu.co", password: "password123", role: "ADMIN" },
      { email: "aiobandojss@gmail.com", password: "Js2002S2009+++", role: "ADMIN" },
    ];
  }

  // Método para debug - verificar estado actual
  async debugAuthState(): Promise<void> {
    console.log("\n🔍 === DEBUG AUTH STATE COMPLETO ===");
    
    // Verificar tokens en todos los storages
    console.log("\n📦 VERIFICANDO ALMACENAMIENTO:");
    
    // SecureStore
    try {
      const secureToken = await AsyncStorage.getItem("@educanexo360_token");
      const secureRefresh = await AsyncStorage.getItem("refreshToken");
      console.log("🔐 SecureStore:");
      console.log("   - Token:", secureToken ? `SÍ (${secureToken.length} chars)` : "NO");
      console.log("   - Refresh:", secureRefresh ? `SÍ (${secureRefresh.length} chars)` : "NO");
      if (secureToken) {
        console.log("   - Token preview:", secureToken.substring(0, 30) + "...");
      }
    } catch (e) {
      console.log("🔐 SecureStore: ERROR -", e);
    }
    
    // AsyncStorage
    try {
      const asyncToken = await AsyncStorage.getItem(this.TOKEN_KEY);
      const asyncRefresh = await AsyncStorage.getItem(this.REFRESH_TOKEN_KEY);
      console.log("💾 AsyncStorage:");
      console.log("   - Token:", asyncToken ? `SÍ (${asyncToken.length} chars)` : "NO");
      console.log("   - Refresh:", asyncRefresh ? `SÍ (${asyncRefresh.length} chars)` : "NO");
      if (asyncToken) {
        console.log("   - Token preview:", asyncToken.substring(0, 30) + "...");
      }
    } catch (e) {
      console.log("💾 AsyncStorage: ERROR -", e);
    }
    
    // Estado general
    const token = await this.getStoredToken();
    const user = await this.getCurrentUser();
    const isAuth = await this.isAuthenticated();
    
    console.log("\n📊 ESTADO GENERAL:");
    console.log("   - Token final:", token ? `SÍ (${token.substring(0, 20)}...)` : "NO");
    console.log("   - Usuario:", user ? `SÍ (${user.nombre})` : "NO");
    console.log("   - Autenticado:", isAuth ? "SÍ" : "NO");
    
    if (user) {
      console.log("\n👤 DETALLES USUARIO:");
      console.log("   - ID:", user._id);
      console.log("   - Email:", user.email);
      console.log("   - Tipo:", user.tipo);
      console.log("   - EscuelaId:", user.escuelaId);
      console.log("   - Estado:", user.estado);
    }
    
    if (token) {
      console.log("\n🔑 ANÁLISIS TOKEN:");
      const parts = token.split('.');
      console.log("   - Partes JWT:", parts.length, "(debe ser 3)");
      console.log("   - Longitud total:", token.length);
      
      // Intentar decodificar el payload (sin verificar firma)
      if (parts.length === 3) {
        try {
          const payload = JSON.parse(atob(parts[1]));
          console.log("   - Payload decodificado:");
          console.log("     • sub (userId):", payload.sub);
          console.log("     • iat:", payload.iat ? new Date(payload.iat * 1000).toLocaleString() : "N/A");
          console.log("     • exp:", payload.exp ? new Date(payload.exp * 1000).toLocaleString() : "N/A");
          
          if (payload.exp) {
            const now = Date.now() / 1000;
            const isExpired = payload.exp < now;
            console.log("     • ¿Expirado?:", isExpired ? "SÍ ⚠️" : "NO ✅");
          }
        } catch (e) {
          console.log("   - Error decodificando payload:", e);
        }
      }
    }
    
    console.log("\n=== END DEBUG ===\n");
  }

  // Método para forzar limpieza completa (útil para debugging)
  async forceCleanAuth(): Promise<void> {
    console.log("🧹 === LIMPIEZA FORZADA DE AUTENTICACIÓN ===");
    
    try {
      // Limpiar SecureStore
      try {
        await AsyncStorage.removeItem("@educanexo360_token"); 
        await AsyncStorage.removeItem("refreshToken");
        console.log("✅ SecureStore limpiado");
      } catch (e) {
        console.log("⚠️ Error limpiando SecureStore:", e);
      }
      
      // Limpiar AsyncStorage
      try {
        await AsyncStorage.multiRemove([
          this.TOKEN_KEY,
          this.REFRESH_TOKEN_KEY,
          this.USER_KEY,
          "@educanexo360_token",
          "@educanexo360_refreshToken",
          "@educanexo360_user"
        ]);
        console.log("✅ AsyncStorage limpiado");
      } catch (e) {
        console.log("⚠️ Error limpiando AsyncStorage:", e);
      }
      
      console.log("🧹 Limpieza completa finalizada");
      console.log("💡 Ahora puedes hacer login nuevamente\n");
    } catch (error) {
      console.error("❌ Error en limpieza forzada:", error);
    }
  }

  // Verificar si el token actual es válido haciendo una petición de prueba
  async verifyTokenWithBackend(): Promise<boolean> {
    try {
      console.log("🔍 Verificando token con el backend...");
      
      const token = await this.getStoredToken();
      if (!token) {
        console.log("❌ No hay token para verificar");
        return false;
      }
      
      // Hacer una petición simple al backend
      const response = await this.axiosInstance.get("/auth/verify", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.status === 200) {
        console.log("✅ Token válido según el backend");
        return true;
      } else {
        console.log("❌ Token inválido según el backend");
        return false;
      }
    } catch (error: any) {
      console.log("❌ Error verificando token:", error.message);
      if (error.response?.status === 401) {
        console.log("🔒 Backend respondió 401 - Token inválido o expirado");
      }
      return false;
    }
  }
}

export const authService = new AuthService();