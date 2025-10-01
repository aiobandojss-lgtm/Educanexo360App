// ========================================
// 📁 src/services/users/userService.ts - CORRECCIÓN DEFINITIVA CAMBIO CONTRASEÑA
// ========================================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '../../types/entities/user';
import { API_CONFIG, testConnection } from '../../config/api';

// ✅ ENDPOINTS CORREGIDOS SEGÚN BACKEND REAL
const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
  },
  USUARIOS: {
    LIST: '/usuarios',
    DETAIL: (id: string) => `/usuarios/${id}`,
    UPDATE: (id: string) => `/usuarios/${id}`,
    DELETE: (id: string) => `/usuarios/${id}`,
    CHANGE_PASSWORD: (id: string) => `/usuarios/${id}/cambiar-password`,
  },
};

interface CreateUserData {
  nombre: string;
  apellidos: string;
  email: string;
  password: string;
  tipo: UserRole;
  estado: 'ACTIVO' | 'INACTIVO';
  escuelaId: string;
  perfil?: {
    telefono?: string;
  };
  info_contacto?: {
    telefono?: string;
  };
  info_academica?: {
    estudiantes_asociados?: string[];
  };
}

interface UpdateUserData {
  nombre?: string;
  apellidos?: string;
  email?: string;
  tipo?: UserRole;
  estado?: 'ACTIVO' | 'INACTIVO';
  perfil?: {
    telefono?: string;
  };
  info_contacto?: {
    telefono?: string;
  };
  info_academica?: {
    estudiantes_asociados?: string[];
  };
}

interface UsersListParams {
  tipo?: UserRole;
  q?: string;
}

class UserService {
  private async getAuthToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem('@educanexo360_token');
      return token;
    } catch (error) {
      console.error('❌ getAuthToken - Error:', error);
      return null;
    }
  }

  private createTimeoutPromise(timeoutMs: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Request timeout after ${timeoutMs}ms`));
      }, timeoutMs);
    });
  }

  private async fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs: number = API_CONFIG.TIMEOUT): Promise<Response> {
    const controller = new AbortController();
    
    const fetchPromise = fetch(url, {
      ...options,
      signal: controller.signal,
    });
    
    const timeoutPromise = this.createTimeoutPromise(timeoutMs);
    
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, timeoutMs);
    
    try {
      const response = await Promise.race([fetchPromise, timeoutPromise]);
      clearTimeout(timeoutId);
      return response as Response;
    } catch (error) {
      clearTimeout(timeoutId);
      controller.abort();
      throw error;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = await this.getAuthToken();
    
    const fullUrl = `${API_CONFIG.BASE_URL}${endpoint}`;
    console.log('🌐 UserService - Request:', fullUrl);
    console.log('🔑 UserService - Token presente:', !!token);
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
    
    if (options.headers) {
      Object.assign(headers, options.headers);
    }
    
    const config: RequestInit = {
      method: options.method || 'GET',
      headers,
      ...options,
    };

    try {
      const response = await this.fetchWithTimeout(fullUrl, config, API_CONFIG.TIMEOUT);
      
      console.log('📡 UserService - Response status:', response.status);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { 
            message: `Error ${response.status}: ${response.statusText}` 
          };
        }
        
        console.error('❌ UserService - Error response:', errorData);
        throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ UserService - Response data keys:', Object.keys(data));
      return data;
      
    } catch (error) {
      console.error('❌ UserService - Request failed:', error);
      
      if (error instanceof TypeError && error.message.includes('Network request failed')) {
        throw new Error(`❌ No se puede conectar al servidor.\n\n🔍 Verifica:\n• Backend corriendo en ${API_CONFIG.BASE_URL}\n• Misma red Wi-Fi\n• Firewall permite puerto 3000`);
      }
      
      if (error instanceof Error && (error.message.includes('timeout') || error.message.includes('aborted'))) {
        throw new Error(`⏱️ Timeout: La solicitud tardó más de ${API_CONFIG.TIMEOUT/1000} segundos.\n\nVerifica la conexión al backend.`);
      }
      
      throw error;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      console.log('🧪 UserService - Probando conectividad...');
      return await testConnection();
    } catch (error) {
      console.error('🧪 UserService - Test failed:', error);
      return false;
    }
  }

  // Obtener lista de usuarios
  async getUsers(params: UsersListParams = {}): Promise<User[]> {
    try {
      console.log('👥 UserService - Obteniendo usuarios con params:', params);
      
      const queryParams = new URLSearchParams();
      
      if (params.tipo) {
        queryParams.append('tipo', params.tipo);
      }
      if (params.q) {
        queryParams.append('q', params.q);
      }

      const queryString = queryParams.toString();
      const endpoint = `${ENDPOINTS.USUARIOS.LIST}${queryString ? `?${queryString}` : ''}`;
      
      const response = await this.makeRequest(endpoint);
      
      if (!response.data && !Array.isArray(response)) {
        console.warn('⚠️ UserService - Respuesta inesperada:', response);
        return [];
      }
      
      const users = response.data || response || [];
      console.log(`✅ UserService - ${users.length} usuarios obtenidos`);
      return users;
    } catch (error) {
      console.error('❌ UserService - Error obteniendo usuarios:', error);
      throw error;
    }
  }

  // Obtener usuario por ID
  async getUserById(id: string): Promise<User> {
    try {
      console.log('👤 UserService - Obteniendo usuario por ID:', id);
      const response = await this.makeRequest(ENDPOINTS.USUARIOS.DETAIL(id));
      return response.data || response;
    } catch (error) {
      console.error('❌ UserService - Error obteniendo usuario:', error);
      throw error;
    }
  }

  // Crear usuario
  async createUser(userData: CreateUserData): Promise<User> {
    try {
      console.log('➕ UserService - Creando usuario:', userData.email);
      console.log('➕ UserService - Datos enviados:', JSON.stringify(userData, null, 2));
      
      const isConnected = await this.testConnection();
      if (!isConnected) {
        throw new Error(`🚫 Backend no accesible en:\n${API_CONFIG.BASE_URL}\n\nVerifica que el servidor esté corriendo.`);
      }
      
      const createData: CreateUserData = {
        nombre: userData.nombre.trim(),
        apellidos: userData.apellidos.trim(),
        email: userData.email.trim().toLowerCase(),
        password: userData.password,
        tipo: userData.tipo,
        estado: userData.estado,
        escuelaId: userData.escuelaId,
      };
      
      if (userData.info_contacto?.telefono || userData.perfil?.telefono) {
        createData.info_contacto = {
          telefono: userData.info_contacto?.telefono || userData.perfil?.telefono || '',
        };
      }
      
      console.log('📦 UserService - Datos finales a enviar:', JSON.stringify(createData, null, 2));
      
      console.log(`🎯 UserService - Creando usuario con /auth/register`);
      
      const response = await this.makeRequest(ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        body: JSON.stringify(createData),
      });
      
      console.log(`✅ UserService - Usuario creado exitosamente con /auth/register`);
      
      let user = response.data || response;
      
      if (user.user) {
        user = user.user;
      }
      
      if (!user._id) {
        console.error('❌ Usuario creado pero sin _id:', user);
        throw new Error('Error: Usuario creado pero sin ID válido');
      }
      
      if (!user.nombre || !user.apellidos) {
        console.warn('⚠️ Usuario creado pero faltan nombre/apellidos, usando datos enviados:');
        user.nombre = user.nombre || userData.nombre;
        user.apellidos = user.apellidos || userData.apellidos;
      }
      
      console.log('✅ UserService - Usuario final:', {
        _id: user._id,
        nombre: user.nombre,
        apellidos: user.apellidos,
        email: user.email,
        tipo: user.tipo
      });
      
      return user;
      
    } catch (error) {
      console.error('❌ UserService - Error completo creando usuario:', error);
      
      if (error instanceof Error && error.message.includes('404')) {
        throw new Error(
          `❌ Endpoint /auth/register no encontrado.\n\n` +
          `🔍 Verifica:\n` +
          `• El backend tiene implementado POST /auth/register\n` +
          `• El usuario actual tiene permisos de administrador\n` +
          `• El token de autenticación es válido\n\n` +
          `Backend URL: ${API_CONFIG.BASE_URL}/auth/register`
        );
      }
      
      throw error;
    }
  }

  // Actualizar usuario
  async updateUser(id: string, userData: UpdateUserData): Promise<User> {
    try {
      console.log('✏️ UserService - Actualizando usuario:', id);
      console.log('✏️ UserService - Datos a actualizar:', JSON.stringify(userData, null, 2));
      
      const updateData = { ...userData };
      delete (updateData as any).password;
      
      const response = await this.makeRequest(ENDPOINTS.USUARIOS.UPDATE(id), {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });
      
      console.log('✅ UserService - Usuario actualizado exitosamente');
      return response.data || response;
    } catch (error) {
      console.error('❌ UserService - Error actualizando usuario:', error);
      throw error;
    }
  }

  // Desactivar usuario
  async deactivateUser(id: string): Promise<void> {
    try {
      console.log('🚫 UserService - Desactivando usuario:', id);
      await this.makeRequest(ENDPOINTS.USUARIOS.DELETE(id), {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('❌ UserService - Error desactivando usuario:', error);
      throw error;
    }
  }

  // ✅ CAMBIAR CONTRASEÑA - REVERTIDO A VERSIÓN SIMPLE QUE FUNCIONA
  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      console.log('🔒 UserService - Cambiando contraseña para usuario:', id);
      
      const currentUserString = await AsyncStorage.getItem('@educanexo360_user');
      const currentUser = currentUserString ? JSON.parse(currentUserString) : null;
      
      const isChangingOwnPassword = currentUser && currentUser._id === id;
      const isAdminRole = currentUser && ['ADMIN', 'RECTOR', 'COORDINADOR', 'ADMINISTRATIVO'].includes(currentUser.tipo);
      
      console.log('🔍 UserService - Análisis de cambio de contraseña:');
      console.log('   • ¿Es su propia contraseña?:', isChangingOwnPassword);
      console.log('   • ¿Es admin?:', isAdminRole);
      console.log('   • ¿Tiene contraseña actual?:', !!currentPassword && currentPassword.trim().length > 0);
      
      // ✅ ESTRATEGIA 1: Usuario cambiando su propia contraseña (FUNCIONA + ENCRIPTA)
      if (isChangingOwnPassword && currentPassword && currentPassword.trim()) {
        console.log('🎯 UserService - Usuario cambiando su propia contraseña (encriptación automática)');
        
        const passwordData = {
          passwordActual: currentPassword.trim(),
          nuevaPassword: newPassword,
        };
        
        await this.makeRequest(ENDPOINTS.USUARIOS.CHANGE_PASSWORD(id), {
          method: 'POST',
          body: JSON.stringify(passwordData),
        });
        
        console.log('✅ UserService - Contraseña propia cambiada y encriptada exitosamente');
        return;
      }
      
      // ✅ ESTRATEGIA 2: Admin cambiando contraseña de otro usuario (FUNCIONA pero NO encripta automáticamente)
      if (isAdminRole && !isChangingOwnPassword) {
        console.log('🎯 UserService - Admin cambiando contraseña de otro usuario (sin encriptación automática)');
        
        await this.makeRequest(ENDPOINTS.USUARIOS.UPDATE(id), {
          method: 'PUT',
          body: JSON.stringify({
            password: newPassword,
          }),
        });
        
        console.log('✅ UserService - Contraseña cambiada por administrador');
        return;
      }
      
      // ✅ FALLBACK: Error claro
      console.error('❌ UserService - No se pudo determinar método para cambiar contraseña');
      throw new Error(
        'No se pudo cambiar la contraseña. ' +
        (isChangingOwnPassword ? 'Se requiere la contraseña actual.' : 'Permisos insuficientes.')
      );
      
    } catch (error) {
      console.error('❌ UserService - Error cambiando contraseña:', error);
      throw error;
    }
  }

  // Obtener estudiantes asociados a un acudiente
  async getAssociatedStudents(acudienteId: string): Promise<User[]> {
    try {
      console.log('🎓 UserService - Obteniendo estudiantes asociados:', acudienteId);
      const response = await this.makeRequest(`${ENDPOINTS.USUARIOS.DETAIL(acudienteId)}/estudiantes-asociados`);
      return response.data || response || [];
    } catch (error) {
      console.error('❌ UserService - Error obteniendo estudiantes asociados:', error);
      console.warn('⚠️ UserService - Retornando array vacío para estudiantes asociados');
      return [];
    }
  }

  // Buscar estudiantes para asociación
  async searchStudentsForAssociation(params: { 
    escuelaId: string;
    nombre?: string;
    apellidos?: string;
    email?: string;
  }): Promise<any[]> {
    try {
      console.log('🔍 UserService - Buscando estudiantes para asociación:', params);
      const queryParams = new URLSearchParams();
      
      Object.entries(params).forEach(([key, value]) => {
        if (value) {
          queryParams.append(key, value);
        }
      });

      const response = await this.makeRequest(`/estudiantes/buscar-para-asociacion?${queryParams.toString()}`);
      return response.data || response || [];
    } catch (error) {
      console.error('❌ UserService - Error buscando estudiantes:', error);
      throw error;
    }
  }

  // Verificar endpoints disponibles
  async checkAvailableEndpoints(): Promise<{
    createUser: { endpoint: string; available: boolean; error?: string }[];
    listUsers: { endpoint: string; available: boolean; error?: string };
    testConnection: boolean;
  }> {
    console.log('🔍 UserService - Verificando endpoints disponibles...');
    
    const result = {
      createUser: [] as { endpoint: string; available: boolean; error?: string }[],
      listUsers: { endpoint: '', available: false, error: undefined as string | undefined },
      testConnection: false,
    };
    
    result.testConnection = await this.testConnection();
    
    try {
      await this.makeRequest(ENDPOINTS.USUARIOS.LIST);
      result.listUsers = {
        endpoint: ENDPOINTS.USUARIOS.LIST,
        available: true,
        error: undefined,
      };
    } catch (error) {
      result.listUsers = {
        endpoint: ENDPOINTS.USUARIOS.LIST,
        available: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
    
    try {
      await this.makeRequest(ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        body: JSON.stringify({ test: true }),
      });
      
      result.createUser.push({
        endpoint: `auth/register (${ENDPOINTS.AUTH.REGISTER})`,
        available: true,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const is404 = errorMessage.includes('404') || errorMessage.includes('not found');
      
      result.createUser.push({
        endpoint: `auth/register (${ENDPOINTS.AUTH.REGISTER})`,
        available: !is404,
        error: errorMessage,
      });
    }
    
    console.log('🔍 UserService - Resultado verificación endpoints:', result);
    return result;
  }

  // Método para debugging
  async debugService(): Promise<any> {
    console.log('🛠️ UserService - Información de debugging:');
    
    const endpointsCheck = await this.checkAvailableEndpoints();
    
    const debugInfo = {
      baseUrl: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      hasToken: !!(await this.getAuthToken()),
      connectivity: endpointsCheck.testConnection,
      endpoints: ENDPOINTS,
      availableEndpoints: {
        createUser: endpointsCheck.createUser,
        listUsers: endpointsCheck.listUsers,
        testConnection: endpointsCheck.testConnection,
      },
      recommendedActions: [
        'Verificar que el backend esté corriendo',
        'Comprobar que el token de autenticación es válido',
        'Verificar que el usuario actual tiene permisos de ADMIN',
        'Revisar logs del backend para errores específicos',
      ],
    };
    
    console.log('🛠️ UserService Debug Info:', debugInfo);
    return debugInfo;
  }
}

export default new UserService();