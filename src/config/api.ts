// ========================================
// 📁 src/config/api.ts - CONFIGURACIÓN CORREGIDA
// ========================================
import { Platform } from 'react-native';

// ✅ CONFIGURACIÓN BASE CORREGIDA
const getBaseUrl = (): string => {
  // En desarrollo, usar IP local para que funcione en dispositivos físicos
  if (__DEV__) {
    // ✅ CAMBIAR ESTA IP POR LA IP DE TU COMPUTADORA
    // Para encontrar tu IP: ipconfig (Windows) o ifconfig (Mac/Linux)
    return Platform.select({
      ios: 'http://192.168.1.100:3000/api',
      android: 'http://192.168.1.4:3000/api',
      default: 'http://192.168.1.4:3000/api',
    });
  }
  
  // En producción, usar la URL del servidor
  return 'https://tu-servidor-produccion.com/api';
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  TIMEOUT: 15000, // 15 segundos
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
} as const;

// ✅ ENDPOINTS CORREGIDOS SEGÚN DOCUMENTACIÓN DEL BACKEND
export const ENDPOINTS = {
  // Autenticación
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY: '/auth/verify',
  },
  
  // Usuarios - ✅ CORREGIDOS SEGÚN BACKEND
  USUARIOS: {
    LIST: '/usuarios',
    CREATE: '/usuarios',
    DETAIL: (id: string) => `/usuarios/${id}`,
    UPDATE: (id: string) => `/usuarios/${id}`,
    DELETE: (id: string) => `/usuarios/${id}`,
    CHANGE_PASSWORD: (id: string) => `/usuarios/${id}/cambiar-password`,
    DOCENTES: '/usuarios/docentes',
    ESTUDIANTES: '/usuarios/estudiantes',
    PADRES: '/usuarios/padres',
    ASSOCIATED_STUDENTS: (id: string) => `/usuarios/${id}/estudiantes-asociados`,
    ASSOCIATE_STUDENT: (id: string) => `/usuarios/${id}/asociar-estudiante`,
    DISASSOCIATE_STUDENT: (id: string, estudianteId: string) => `/usuarios/${id}/estudiantes-asociados/${estudianteId}`,
  },
  
  // Escuelas
  ESCUELAS: {
    LIST: '/escuelas',
    CREATE: '/escuelas',
    DETAIL: (id: string) => `/escuelas/${id}`,
    UPDATE: (id: string) => `/escuelas/${id}`,
    DELETE: (id: string) => `/escuelas/${id}`,
    PERIODOS: (id: string) => `/escuelas/${id}/periodos`,
  },
  
  // Cursos
  CURSOS: {
    LIST: '/cursos',
    CREATE: '/cursos',
    DETAIL: (id: string) => `/cursos/${id}`,
    UPDATE: (id: string) => `/cursos/${id}`,
    DELETE: (id: string) => `/cursos/${id}`,
    ESTUDIANTES: (id: string) => `/cursos/${id}/estudiantes`,
    ADD_ESTUDIANTE: (id: string) => `/cursos/${id}/estudiantes`,
    REMOVE_ESTUDIANTE: (id: string, estudianteId: string) => `/cursos/${id}/estudiantes/${estudianteId}`,
  },
  
  // Asistencia
  ASISTENCIA: {
    LIST: '/asistencia',
    CREATE: '/asistencia',
    DETAIL: (id: string) => `/asistencia/${id}`,
    UPDATE: (id: string) => `/asistencia/${id}`,
    DELETE: (id: string) => `/asistencia/${id}`,
    FINALIZAR: (id: string) => `/asistencia/${id}/finalizar`,
    DIA: '/asistencia/dia',
    ESTADISTICAS_CURSO: (cursoId: string) => `/asistencia/estadisticas/curso/${cursoId}`,
    ESTADISTICAS_ESTUDIANTE: (estudianteId: string) => `/asistencia/estadisticas/estudiante/${estudianteId}`,
    RESUMEN_PERIODO: (periodoId: string) => `/asistencia/resumen/periodo/${periodoId}`,
  },
  
  // Mensajes
  MENSAJES: {
    LIST: '/mensajes',
    CREATE: '/mensajes',
    DETAIL: (id: string) => `/mensajes/${id}`,
    DELETE: (id: string) => `/mensajes/${id}`,
    ENVIADOS: '/mensajes/enviados',
    MARCAR_LEIDO: (id: string) => `/mensajes/${id}/leer`,
    ADJUNTO: (id: string) => `/mensajes/adjunto/${id}`,
  },
  
  // Calendario
  CALENDARIO: {
    LIST: '/calendario',
    CREATE: '/calendario',
    DETAIL: (id: string) => `/calendario/${id}`,
    UPDATE: (id: string) => `/calendario/${id}`,
    DELETE: (id: string) => `/calendario/${id}`,
    CONFIRMAR: (id: string) => `/calendario/${id}/confirmar`,
    ADJUNTO: (id: string) => `/calendario/${id}/adjunto`,
  },
  
  // Anuncios
  ANUNCIOS: {
    LIST: '/anuncios',
    CREATE: '/anuncios',
    DETAIL: (id: string) => `/anuncios/${id}`,
    UPDATE: (id: string) => `/anuncios/${id}`,
    PUBLICAR: (id: string) => `/anuncios/${id}/publicar`,
    ARCHIVAR: (id: string) => `/anuncios/${id}/archivar`,
    IMAGEN: (id: string, imagenId: string) => `/anuncios/${id}/imagen/${imagenId}`,
    ADJUNTO: (id: string, adjuntoId: string) => `/anuncios/${id}/adjunto/${adjuntoId}`,
  },
  
  // Calificaciones
  CALIFICACIONES: {
    LIST: '/calificaciones',
    CREATE: '/calificaciones',
    DETAIL: (id: string) => `/calificaciones/${id}`,
    UPDATE: (id: string) => `/calificaciones/${id}`,
    DELETE: (id: string) => `/calificaciones/${id}`,
    ESTUDIANTE: (estudianteId: string) => `/calificaciones/estudiante/${estudianteId}`,
    ASIGNATURA: (asignaturaId: string) => `/calificaciones/asignatura/${asignaturaId}`,
  },
  
  // Boletines
  BOLETIN: {
    ESTUDIANTE: (estudianteId: string) => `/boletin/estudiante/${estudianteId}`,
    CURSO: (cursoId: string) => `/boletin/curso/${cursoId}`,
    GENERAR: '/boletin/generar',
  },
  
  // Notificaciones
  NOTIFICACIONES: {
    LIST: '/notificaciones',
    MARCAR_LEIDA: (id: string) => `/notificaciones/${id}/leer`,
    DELETE: (id: string) => `/notificaciones/${id}`,
    LEER_TODAS: '/notificaciones/leer-todas',
  },
  
  // Asignaturas
  ASIGNATURAS: {
    LIST: '/asignaturas',
    CREATE: '/asignaturas',
    DETAIL: (id: string) => `/asignaturas/${id}`,
    UPDATE: (id: string) => `/asignaturas/${id}`,
    DELETE: (id: string) => `/asignaturas/${id}`,
  },
} as const;

// ✅ FUNCIÓN PARA OBTENER IP LOCAL AUTOMÁTICAMENTE
export const getLocalIP = async (): Promise<string> => {
  try {
    // En desarrollo, intentar detectar la IP automáticamente
    if (__DEV__) {
      // Esto es solo una función de ayuda, en la práctica necesitarás
      // configurar manualmente la IP de tu computadora
      console.log('💡 Para configurar la IP correcta:');
      console.log('   Windows: Ejecuta "ipconfig" en CMD');
      console.log('   Mac/Linux: Ejecuta "ifconfig" en Terminal');
      console.log('   Busca la dirección IPv4 de tu red local (192.168.x.x)');
    }
    return '192.168.1.100'; // IP por defecto
  } catch (error) {
    console.warn('No se pudo obtener la IP local, usando por defecto');
    return '192.168.1.100';
  }
};

// ✅ FUNCIÓN PARA PROBAR CONECTIVIDAD
// 🧪 FUNCIÓN PARA PROBAR CONECTIVIDAD
export const testConnection = async (): Promise<boolean> => {
  try {
    console.log('🧪 Probando conectividad con:', API_CONFIG.BASE_URL);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${API_CONFIG.BASE_URL.replace('/api', '')}/`, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      console.log('✅ Conectividad exitosa');
      return true;
    } else {
      console.log('⚠️ Backend responde pero con error:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Error de conectividad:', error);
    return false;
  }
};

console.log('🌐 API Config cargada:', API_CONFIG.BASE_URL);

// ✅ FUNCIÓN PARA DEBUG
export const getDebugInfo = () => {
  return {
    baseUrl: API_CONFIG.BASE_URL,
    platform: Platform.OS,
    isDevelopment: __DEV__,
    timeout: API_CONFIG.TIMEOUT,
    headers: API_CONFIG.HEADERS,
  };
};

// ✅ FUNCIÓN PARA CAMBIAR IP EN TIEMPO DE EJECUCIÓN (ÚTIL PARA DEBUG)
export const updateBaseUrl = (newIp: string, port: number = 3000) => {
  const newUrl = `http://${newIp}:${port}/api`;
  (API_CONFIG as any).BASE_URL = newUrl;
  console.log('🔄 URL base actualizada a:', newUrl);
  return newUrl;
};

// ✅ EXPORTAR URL BASE PARA USAR EN COMPONENTES
export const API_BASE_URL = API_CONFIG.BASE_URL;

// ✅ CONSTANTES ÚTILES
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const REQUEST_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  PATCH: 'PATCH',
} as const;

// ✅ HELPER PARA CONSTRUIR URLS CON QUERY PARAMS
export const buildUrl = (endpoint: string, params?: Record<string, string | number>) => {
  if (!params) return endpoint;
  
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryParams.append(key, String(value));
    }
  });
  
  const queryString = queryParams.toString();
  return queryString ? `${endpoint}?${queryString}` : endpoint;
};

// ✅ VALIDADOR DE URL
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};




console.log('🌐 API Configuration loaded:');
console.log('   Base URL:', API_CONFIG.BASE_URL);
console.log('   Platform:', Platform.OS);
console.log('   Development:', __DEV__);
console.log('   Timeout:', API_CONFIG.TIMEOUT, 'ms');