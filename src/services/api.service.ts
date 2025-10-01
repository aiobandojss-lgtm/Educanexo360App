import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_CONFIG } from "../config/api";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  meta?: {
    total: number;
    pagina: number;
    limite: number;
    totalPaginas: number;
  };
  message?: string;
  error?: string;
}

const STORAGE_KEYS = {
  TOKEN: "@educanexo360_token",
  REFRESH_TOKEN: "@educanexo360_refresh_token",
  USER: "@educanexo360_user",
};

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: API_CONFIG.HEADERS,
    });

    console.log('🌐 ApiService inicializado con:', API_CONFIG.BASE_URL);

    // ✅ INTERCEPTOR PARA AGREGAR TOKEN
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        try {
          const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
          if (token) {
            const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
            config.headers.Authorization = `Bearer ${cleanToken}`;
            console.log('🔐 Token agregado a la petición');
          } else {
            console.log('⚠️ No se encontró token - petición sin autenticación');
          }
        } catch (error) {
          console.error('❌ Error obteniendo token:', error);
        }
        
        console.log(`📡 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ Error en request interceptor:', error);
        return Promise.reject(error);
      }
    );

    // ✅ INTERCEPTOR PARA MANEJAR RESPUESTAS Y ERRORES
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`);
        return response;
      },
      async (error: AxiosError) => {
        const config = error.config;
        console.error(`❌ ${config?.method?.toUpperCase()} ${config?.url}:`, {
          status: error.response?.status || 'NETWORK_ERROR',
          message: error.message,
          data: error.response?.data
        });
        
        if (error.response?.status === 401) {
          console.log('🔒 Token expirado, limpiando sesión...');
          await this.logout();
        }
        
        return Promise.reject(error);
      }
    );
  }

  async logout() {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.USER,
    ]);
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  async postFormData<T>(url: string, formData: FormData): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
}

export const apiService = new ApiService();