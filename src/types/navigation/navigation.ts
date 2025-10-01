// src/types/navigation/navigation.ts - AGREGAR MENSAJERÍA
import { UserRole  } from "../entities/user";

// Root Stack - AGREGAR MENSAJERÍA
export type RootStackParamList = {
  Login: undefined;
  MainWithModals: undefined;
  Loading: undefined;
  // 🔔 MENSAJERÍA
  Messages: undefined;
  CreateMessage: { originalMessage?: any };
  MessageDetail: { messageId: string };
  CreateEvent: { eventId?: string; date?: string }; 
  // PERFIL
  EditProfile: undefined;
  ChangePassword: undefined;
};

// Main Tabs - SIN CAMBIOS
export type MainTabParamList = {
  Dashboard: undefined;
  Mensajes: undefined;
  Eventos: undefined;
  Anuncios: undefined;
  Perfil: undefined;
};

// Drawer Menu - SIN CAMBIOS
export type DrawerParamList = {
  MainTabs: undefined;
  Usuarios: undefined;
  Cursos: undefined;
  Asistencia: undefined;
  UsersManagement: undefined;
};

// Modal Stack - AGREGAR MENSAJERÍA
export type ModalStackParamList = {
  Main: undefined;
  CreateMessage: { originalMessage?: any };
  CreateAnnouncement: undefined;
  CreateAttendance: undefined;
};

// Configuración de navegación por rol - ORIGINAL
export const NAVIGATION_CONFIG = {
  MAIN_TABS: ["Dashboard", "Mensajes", "Eventos", "Anuncios", "Perfil"],

  DRAWER_ITEMS: {
    RECTOR: ["Usuarios", "Cursos", "Asistencia"],
    ADMIN: ["Usuarios", "Cursos", "Asistencia"],
    ADMINISTRATIVO: ["Cursos", "Asistencia"],
    COORDINADOR: ["Usuarios", "Cursos", "Asistencia"],
    DOCENTE: ["Cursos", "Asistencia"],
    ESTUDIANTE: [],
    ACUDIENTE: [],
  } as Record<UserRole, string[]>,

  CREATE_SCREENS: {
    RECTOR: ["CreateMessage", "CreateAnnouncement", "CreateAttendance"],
    ADMIN: ["CreateMessage", "CreateAnnouncement", "CreateAttendance"],
    ADMINISTRATIVO: ["CreateMessage", "CreateAnnouncement", "CreateAttendance"],
    COORDINADOR: ["CreateMessage", "CreateAnnouncement", "CreateAttendance"],
    DOCENTE: ["CreateMessage", "CreateAnnouncement", "CreateAttendance"],
    ESTUDIANTE: ["CreateMessage"],
    ACUDIENTE: ["CreateMessage"],
  } as Record<UserRole, string[]>,
};
