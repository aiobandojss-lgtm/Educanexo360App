// Configuración base de la API
export const API_CONFIG = {
  // Cambia esta URL por la de tu backend en producción
  BASE_URL: __DEV__
    ? "http://localhost:3000/api" // Para desarrollo - cambiar por tu IP local
    : "https://tu-backend-produccion.com/api", // Para producción

  TIMEOUT: 10000, // 10 segundos
  RETRY_ATTEMPTS: 3,
};

// Endpoints de autenticación
export const AUTH_ENDPOINTS = {
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  REFRESH_TOKEN: "/auth/refresh-token",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  VERIFY_TOKEN: "/auth/verify-token",
};

// Endpoints de usuarios
export const USER_ENDPOINTS = {
  BASE: "/usuarios",
  LIST: "/usuarios",
  DETAIL: (id: string) => `/usuarios/${id}`,
  CREATE: "/usuarios",
  UPDATE: (id: string) => `/usuarios/${id}`,
  DELETE: (id: string) => `/usuarios/${id}`,
  DOCENTES: "/usuarios/docentes",
  ESTUDIANTES: "/usuarios/estudiantes",
  ACUDIENTES: "/usuarios/padres",
  PROFILE: "/usuarios/perfil",
};

// Endpoints de mensajería
export const MESSAGE_ENDPOINTS = {
  BASE: "/mensajes",
  LIST: "/mensajes",
  DETAIL: (id: string) => `/mensajes/${id}`,
  SENT: "/mensajes/enviados",
  CREATE: "/mensajes",
  DELETE: (id: string) => `/mensajes/${id}`,
  MARK_READ: (id: string) => `/mensajes/${id}/leer`,
  ATTACHMENT: (id: string) => `/mensajes/adjunto/${id}`,
};

// Endpoints de escuelas
export const SCHOOL_ENDPOINTS = {
  BASE: "/escuelas",
  LIST: "/escuelas",
  DETAIL: (id: string) => `/escuelas/${id}`,
  CREATE: "/escuelas",
  UPDATE: (id: string) => `/escuelas/${id}`,
  DELETE: (id: string) => `/escuelas/${id}`,
};

// Endpoints de cursos
export const COURSE_ENDPOINTS = {
  BASE: "/cursos",
  LIST: "/cursos",
  DETAIL: (id: string) => `/cursos/${id}`,
  CREATE: "/cursos",
  UPDATE: (id: string) => `/cursos/${id}`,
  DELETE: (id: string) => `/cursos/${id}`,
  STUDENTS: (id: string) => `/cursos/${id}/estudiantes`,
  ADD_STUDENT: (id: string) => `/cursos/${id}/estudiantes`,
  REMOVE_STUDENT: (courseId: string, studentId: string) =>
    `/cursos/${courseId}/estudiantes/${studentId}`,
};

// Endpoints de asistencia
export const ATTENDANCE_ENDPOINTS = {
  BASE: "/asistencia",
  LIST: "/asistencia",
  DETAIL: (id: string) => `/asistencia/${id}`,
  CREATE: "/asistencia",
  UPDATE: (id: string) => `/asistencia/${id}`,
  DELETE: (id: string) => `/asistencia/${id}`,
  FINALIZE: (id: string) => `/asistencia/${id}/finalizar`,
  BY_DAY: "/asistencia/dia",
  STATS_COURSE: (courseId: string) =>
    `/asistencia/estadisticas/curso/${courseId}`,
  STATS_STUDENT: (studentId: string) =>
    `/asistencia/estadisticas/estudiante/${studentId}`,
  SUMMARY_PERIOD: (periodId: string) =>
    `/asistencia/resumen/periodo/${periodId}`,
};

// Endpoints de calendario
export const CALENDAR_ENDPOINTS = {
  BASE: "/calendario",
  LIST: "/calendario",
  DETAIL: (id: string) => `/calendario/${id}`,
  CREATE: "/calendario",
  UPDATE: (id: string) => `/calendario/${id}`,
  DELETE: (id: string) => `/calendario/${id}`,
  CONFIRM: (id: string) => `/calendario/${id}/confirmar`,
  ATTACHMENT: (id: string) => `/calendario/${id}/adjunto`,
};

// Endpoints de anuncios
export const ANNOUNCEMENT_ENDPOINTS = {
  BASE: "/anuncios",
  LIST: "/anuncios",
  DETAIL: (id: string) => `/anuncios/${id}`,
  CREATE: "/anuncios",
  UPDATE: (id: string) => `/anuncios/${id}`,
  PUBLISH: (id: string) => `/anuncios/${id}/publicar`,
  ARCHIVE: (id: string) => `/anuncios/${id}/archivar`,
  IMAGE: (announcementId: string, imageId: string) =>
    `/anuncios/${announcementId}/imagen/${imageId}`,
  ATTACHMENT: (announcementId: string, attachmentId: string) =>
    `/anuncios/${announcementId}/adjunto/${attachmentId}`,
};

// Endpoints de calificaciones (para futuras implementaciones)
export const GRADE_ENDPOINTS = {
  BASE: "/calificaciones",
  LIST: "/calificaciones",
  DETAIL: (id: string) => `/calificaciones/${id}`,
  CREATE: "/calificaciones",
  UPDATE: (id: string) => `/calificaciones/${id}`,
  DELETE: (id: string) => `/calificaciones/${id}`,
  BY_STUDENT: (studentId: string) => `/calificaciones/estudiante/${studentId}`,
  BY_SUBJECT: (subjectId: string) => `/calificaciones/asignatura/${subjectId}`,
};

// Endpoints de notificaciones
export const NOTIFICATION_ENDPOINTS = {
  BASE: "/notificaciones",
  LIST: "/notificaciones",
  MARK_READ: (id: string) => `/notificaciones/${id}/leer`,
  DELETE: (id: string) => `/notificaciones/${id}`,
  MARK_ALL_READ: "/notificaciones/leer-todas",
};

// Headers por defecto
export const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
  Accept: "application/json",
};

// Tipos de contenido para archivos
export const CONTENT_TYPES = {
  JSON: "application/json",
  MULTIPART: "multipart/form-data",
  FORM_URLENCODED: "application/x-www-form-urlencoded",
};
