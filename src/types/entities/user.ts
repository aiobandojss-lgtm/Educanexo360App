// Tipos de usuario en el sistema
export type UserRole =
  | "ADMIN"
  | "RECTOR"
  | "COORDINADOR"
  | "ADMINISTRATIVO"  // ← AGREGAR ESTA LÍNEA
  | "DOCENTE"
  | "ESTUDIANTE"
  | "ACUDIENTE";

export type UserStatus = "ACTIVO" | "INACTIVO" | "PENDIENTE";

// Información académica específica por rol
export interface AcademicInfo {
  grado?: string; // Para estudiantes
  docente_principal?: string; // Para estudiantes
  cursos?: string[]; // Para docentes o estudiantes
  estudiantes_asociados?: string[]; // Para acudientes
  asignaturas?: string[]; // Para docentes
}

// Información de contacto
export interface ContactInfo {
  telefono?: string;
  direccion?: string;
  ciudad?: string;
  pais?: string;
}

// Usuario completo
export interface User {
  _id: string;
  nombre: string;
  apellidos: string;
  email: string;
  tipo: UserRole;
  estado: UserStatus;
  escuelaId: string;
  info_academica?: AcademicInfo;
  info_contacto?: ContactInfo;
  avatar?: string;
  fechaNacimiento?: string;
  genero?: string;
  ultimoAcceso?: string;
  createdAt: string;
  updatedAt: string;
}

// Usuario para login/perfil
export interface AuthUser {
  _id: string;
  nombre: string;
  apellidos: string;
  email: string;
  tipo: UserRole;
  escuelaId: string;
  avatar?: string;
}

// Datos de login
export interface LoginCredentials {
  email: string;
  password: string;
}

// Respuesta de autenticación
export interface AuthResponse {
  success: boolean;
  data: {
    token: string;
    refreshToken: string;
    user: AuthUser;
  };
  message: string;
}

// Estado de autenticación
export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// SOLO AGREGAR: Colores por rol para UI
export const ROLE_COLORS: Record<UserRole, string> = {
  ADMIN: "#dc2626",
  RECTOR: "#7c3aed",
  COORDINADOR: "#db2777",
  ADMINISTRATIVO: "#059669", // ← AGREGAR ESTA LÍNEA
  DOCENTE: "#2563eb",
  ESTUDIANTE: "#16a34a",
  ACUDIENTE: "#ea580c",
};

// Después de ROLE_COLORS (línea ~90), agregar:

export const ROLE_ICONS: Record<UserRole, string> = {
  ADMIN: "⚙️",
  RECTOR: "👑",
  COORDINADOR: "📋",
  ADMINISTRATIVO: "🗂️", 
  DOCENTE: "👩‍🏫",
  ESTUDIANTE: "🎓",
  ACUDIENTE: "👨‍👩‍👧‍👦",
};