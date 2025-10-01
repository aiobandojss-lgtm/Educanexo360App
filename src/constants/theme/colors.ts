// src/constants/theme/colors.ts - SOLUCIÓN COMPLETA
import { MD3LightTheme } from "react-native-paper";

export const colors = {
  // Colores principales según prototipos
  primary: "#6366f1",
  secondary: "#8b5cf6",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  white: "#ffffff",
  black: "#000000",

  // Grises y superficies
  surface: {
    main: "#f8fafc",
    secondary: "#f1f5f9",
    onSurface: "#1e293b",
    onSurfaceVariant: "#64748b",
  },

  // Colores adicionales para gradientes
  purple: {
    500: "#8b5cf6",
    600: "#7c3aed",
    // Agregar niveles que pueden estar siendo buscados
    level1: "#f3f4f6",
    level2: "#e5e7eb",
    level3: "#d1d5db",
    level4: "#9ca3af",
    level5: "#6b7280",
  },

  gray: {
    500: "#6b7280",
    600: "#4b5563",
    // Agregar niveles que pueden estar siendo buscados
    level1: "#f9fafb",
    level2: "#f3f4f6",
    level3: "#e5e7eb",
    level4: "#d1d5db",
    level5: "#9ca3af",
  },

  // Agregar estructura de niveles que puede estar siendo buscada
  level1: "#f9fafb",
  level2: "#f3f4f6",
  level3: "#e5e7eb", // ← ESTA ES LA QUE FALTA
  level4: "#d1d5db",
  level5: "#9ca3af",

  // Colores por rol (según prototipos)
  roles: {
    RECTOR: "#dc2626",
    ADMIN: "#dc2626",
    ADMINISTRATIVO: "#7c3aed",
    DOCENTE: "#059669",
    ESTUDIANTE: "#2563eb",
    ACUDIENTE: "#d97706",
  } as const,
};

// Tema de React Native Paper personalizado
export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    surface: colors.surface.main,
    background: colors.white,
    error: colors.error,
    onSurface: colors.surface.onSurface,
    onSurfaceVariant: colors.surface.onSurfaceVariant,
  },
};
