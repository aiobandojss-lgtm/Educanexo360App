// Tipos para respuestas de la API

// Respuesta genérica de la API
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
}

// Respuesta de error
export interface ApiError {
  success: false;
  message: string;
  errors?: any;
  statusCode?: number;
}

// Respuesta paginada
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Respuesta de autenticación
export interface AuthResponse {
  success: boolean;
  data: {
    token: string;
    refreshToken: string;
    user: {
      _id: string;
      nombre: string;
      apellidos: string;
      email: string;
      tipo: string;
      escuelaId: string;
      avatar?: string;
    };
  };
  message: string;
}

// Respuesta de upload de archivos
export interface UploadResponse {
  success: boolean;
  data: {
    fileId: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    url: string;
  };
  message: string;
}
