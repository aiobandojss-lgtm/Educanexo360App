import { BottomTabScreenProps as RNBottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

// Parámetros para las pantallas principales (Stack Navigator)
export type RootStackParamList = {
  // Autenticación
  Login: undefined;

  // Navegación principal (Bottom Tabs)
  MainTabs: undefined;

  // Pantallas modales/detalles
  MessageDetail: { messageId: string };
  UserDetail: { userId: string };
  UserForm: { userId?: string; mode: "create" | "edit" };
  AttendanceForm: { courseId: string; date?: string };
  EventDetail: { eventId: string };
  AnnouncementDetail: { announcementId: string };

  // Configuraciones
  Settings: undefined;
  Profile: undefined;
  ChangePassword: undefined;
};

// Parámetros para Bottom Tabs
export type BottomTabParamList = {
  Dashboard: undefined;
  Messages: undefined;
  Users: undefined;
  Calendar: undefined;
  Profile: undefined;

  // Pantallas específicas por rol
  Attendance?: undefined; // Solo para docentes
  Grades?: undefined; // Para docentes y estudiantes
  Courses?: undefined; // Para admin y coordinadores
};

// Tipos de pantallas del Stack principal
export type RootStackScreenProps<Screen extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, Screen>;

// Tipos de pantallas del Bottom Tab
export type BottomTabScreenProps<Screen extends keyof BottomTabParamList> =
  CompositeScreenProps<
    RNBottomTabScreenProps<BottomTabParamList, Screen>,
    NativeStackScreenProps<RootStackParamList>
  >;

// Declaración global para navegación tipada
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
