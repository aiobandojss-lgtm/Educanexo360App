// src/services/client.ts
import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Configuración base de la API
const API_CONFIG = {
  BASE_URL: __DEV__
    ? "http://192.168.1.100:3000/api" // Cambia por tu IP local
    : "https://tu-backend-produccion.com/api",
  TIMEOUT: 10000, // 10 segundos
};

// Crear instancia de axios
const client: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Interceptor para agregar token automáticamente
client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem("@educanexo360_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log("Error obteniendo token:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas y errores
client.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // Si el token expiró (401) y no hemos intentado renovarlo
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem(
          "@educanexo360_refresh_token"
        );

        if (refreshToken) {
          // Intentar renovar el token
          const response = await axios.post(
            `${API_CONFIG.BASE_URL}/auth/refresh-token`,
            {
              refreshToken,
            }
          );

          if (response.data.success) {
            const { token, refreshToken: newRefreshToken } = response.data.data;

            // Guardar nuevos tokens
            await AsyncStorage.multiSet([
              ["@educanexo360_token", token],
              ["@educanexo360_refresh_token", newRefreshToken],
            ]);

            // Reintentar la petición original
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return client(originalRequest);
          }
        }

        // Si no se puede renovar, limpiar tokens y redirigir al login
        await AsyncStorage.multiRemove([
          "@educanexo360_token",
          "@educanexo360_refresh_token",
          "@educanexo360_user",
        ]);

        // Aquí podrías disparar un evento para redirigir al login
        console.log("Sesión expirada, redirigiendo al login");
      } catch (refreshError) {
        console.log("Error renovando token:", refreshError);

        // Limpiar tokens
        await AsyncStorage.multiRemove([
          "@educanexo360_token",
          "@educanexo360_refresh_token",
          "@educanexo360_user",
        ]);
      }
    }

    return Promise.reject(error);
  }
);

// Funciones de utilidad para las peticiones más comunes
export const apiRequest = {
  get: <T = any>(url: string, config = {}) => client.get<T>(url, config),

  post: <T = any>(url: string, data = {}, config = {}) =>
    client.post<T>(url, data, config),

  put: <T = any>(url: string, data = {}, config = {}) =>
    client.put<T>(url, data, config),

  patch: <T = any>(url: string, data = {}, config = {}) =>
    client.patch<T>(url, data, config),

  delete: <T = any>(url: string, config = {}) => client.delete<T>(url, config),
};

// Exportar cliente por defecto
export { client };

// Configuración exportada para uso externo
export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  REFRESH_TOKEN: "/auth/refresh-token",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",

  // Users
  USERS: "/usuarios",
  USER_PROFILE: "/usuarios/profile",

  // Messages
  MESSAGES: "/mensajes",
  MESSAGES_SENT: "/mensajes/enviados",

  // Calendar
  CALENDAR: "/calendario",

  // Announcements
  ANNOUNCEMENTS: "/anuncios",

  // Attendance
  ATTENDANCE: "/asistencia",

  // Grades
  GRADES: "/calificaciones",

  // Schools
  SCHOOLS: "/escuelas",

  // Courses
  COURSES: "/cursos",
};

// Función para verificar conectividad
export const checkConnectivity = async (): Promise<boolean> => {
  try {
    const response = await client.get("/health", { timeout: 5000 });
    return response.status === 200;
  } catch (error) {
    console.log("Error verificando conectividad:", error);
    return false;
  }
};

export default client;
