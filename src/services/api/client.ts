import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import {
  API_CONFIG,
  DEFAULT_HEADERS,
  AUTH_ENDPOINTS,
} from "../../constants/api/endpoints";
import {
  getSecureItem,
  setSecureItem,
  removeSecureItem,
} from "../../utils/storage/secureStorage";

// Interface para respuestas de la API
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
}

// Interface para errores de la API
export interface ApiError {
  success: false;
  message: string;
  errors?: any;
  statusCode?: number;
}

class ApiClient {
  private axiosInstance: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: DEFAULT_HEADERS,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - agregar token automáticamente
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        const token = await getSecureItem("accessToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - manejar tokens expirados
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Si ya se está refrescando el token, esperar
            return new Promise((resolve) => {
              this.refreshSubscribers.push((token: string) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(this.axiosInstance(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await getSecureItem("refreshToken");
            if (!refreshToken) {
              throw new Error("No refresh token available");
            }

            const response = await this.axiosInstance.post(
              AUTH_ENDPOINTS.REFRESH_TOKEN,
              {
                refreshToken,
              }
            );

            const { token: newToken } = response.data.data;
            await setSecureItem("accessToken", newToken);

            // Notificar a todas las peticiones en espera
            this.refreshSubscribers.forEach((callback) => callback(newToken));
            this.refreshSubscribers = [];

            // Reintentar la petición original
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.axiosInstance(originalRequest);
          } catch (refreshError) {
            // Si el refresh token también está expirado, cerrar sesión
            await this.clearAuthTokens();
            throw refreshError;
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Métodos HTTP principales
  async get<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> =
        await this.axiosInstance.get(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> =
        await this.axiosInstance.post(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async put<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> =
        await this.axiosInstance.put(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async patch<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> =
        await this.axiosInstance.patch(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> =
        await this.axiosInstance.delete(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Método para subir archivos
  async uploadFile<T>(
    url: string,
    file: FormData,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> =
        await this.axiosInstance.post(url, file, {
          ...config,
          headers: {
            ...config?.headers,
            "Content-Type": "multipart/form-data",
          },
        });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Manejar errores de la API
  private handleError(error: any): ApiError {
    if (error.response) {
      // Error de respuesta del servidor
      return {
        success: false,
        message: error.response.data?.message || "Error en el servidor",
        errors: error.response.data?.errors,
        statusCode: error.response.status,
      };
    } else if (error.request) {
      // Error de red
      return {
        success: false,
        message: "Error de conexión. Verifica tu internet.",
        statusCode: 0,
      };
    } else {
      // Otro tipo de error
      return {
        success: false,
        message: error.message || "Error inesperado",
      };
    }
  }

  // Limpiar tokens de autenticación
  private async clearAuthTokens(): Promise<void> {
    await removeSecureItem("accessToken");
    await removeSecureItem("refreshToken");
  }

  // Configurar tokens de autenticación
  async setAuthTokens(
    accessToken: string,
    refreshToken: string
  ): Promise<void> {
    await setSecureItem("accessToken", accessToken);
    await setSecureItem("refreshToken", refreshToken);
  }

  // Verificar si hay tokens válidos
  async hasValidTokens(): Promise<boolean> {
    const accessToken = await getSecureItem("accessToken");
    const refreshToken = await getSecureItem("refreshToken");
    return !!(accessToken && refreshToken);
  }

  // Obtener instancia de axios para casos especiales
  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}

// Exportar instancia singleton
export const apiClient = new ApiClient();
export default apiClient;
