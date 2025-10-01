// ========================================
// 📁 src/screens/users/UserDetailScreen.tsx - PANTALLA REAL DE DETALLE
// ========================================
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { User, UserRole, ROLE_COLORS, ROLE_ICONS } from '../../types/entities/user';
import userService from '../../services/users/userService';
import { useAuth } from '../../contexts/AuthContext';
import BackButton from '../../components/common/BackButton';

// ✅ TIPOS PARA NAVEGACIÓN
type RootStackParamList = {
  UserDetail: { userId: string };
  EditUser: { userId?: string }; // ✅ CORREGIDO - userId opcional
  ManageStudents: { userId: string };
  UsersManagement: undefined;
};

type UserDetailRouteProp = RouteProp<RootStackParamList, 'UserDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const UserDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<UserDetailRouteProp>();
  const { user: currentUser } = useAuth();
  
  const { userId } = route.params;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [associatedStudents, setAssociatedStudents] = useState<User[]>([]);


  const loadUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('👤 UserDetail - Cargando usuario:', userId);
      
      const userData = await userService.getUserById(userId);
      console.log('✅ UserDetail - Usuario cargado:', userData.nombre, userData.tipo);
      
      setUser(userData);
      
      // Si es acudiente, cargar estudiantes asociados
      if (userData.tipo === 'ACUDIENTE' && userData.info_academica?.estudiantes_asociados?.length) {
        await loadAssociatedStudents(userId);
      }
    } catch (err) {
      console.error('❌ UserDetail - Error cargando usuario:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar usuario';
      setError(errorMessage);
      
      Alert.alert(
        '❌ Error',
        errorMessage,
        [
          {
            text: 'Volver',
            onPress: () => navigation.goBack(),
          },
          {
            text: 'Reintentar',
            onPress: loadUser,
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  }, [userId, navigation]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const loadAssociatedStudents = async (acudienteId: string) => {
    try {
      console.log('🎓 UserDetail - Cargando estudiantes asociados...');
      const students = await userService.getAssociatedStudents(acudienteId);
      console.log('✅ UserDetail - Estudiantes asociados:', students.length);
      setAssociatedStudents(students);
    } catch (err) {
      console.error('❌ UserDetail - Error cargando estudiantes asociados:', err);
    }
  };

  // Obtener iniciales
  const getInitials = (nombre: string, apellidos: string) => {
    return `${nombre.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  };

  // Obtener etiqueta del rol
  const getRoleLabel = (tipo: UserRole) => {
    const roleLabels = {
      RECTOR: 'Rector',
      ADMIN: 'Administrador',
      ADMINISTRATIVO: 'Administrativo',
      DOCENTE: 'Docente',
      ESTUDIANTE: 'Estudiante',
      ACUDIENTE: 'Acudiente',
    };
    return roleLabels[tipo] || tipo;
  };

  // Hacer llamada telefónica
  const handleCallPhone = (telefono: string) => {
    const phoneUrl = `tel:${telefono}`;
    Linking.openURL(phoneUrl).catch(() => {
      Alert.alert('Error', 'No se pudo iniciar la llamada');
    });
  };

  // Enviar email
  const handleSendEmail = (email: string) => {
    const emailUrl = `mailto:${email}`;
    Linking.openURL(emailUrl).catch(() => {
      Alert.alert('Error', 'No se pudo abrir el cliente de email');
    });
  };

  // Verificar permisos para editar
  const canEdit = () => {
    if (!currentUser || !user) return false;
    
    // ADMIN, RECTOR, ADMINISTRATIVO pueden editar a todos
    if (['ADMIN', 'RECTOR', 'ADMINISTRATIVO'].includes(currentUser.tipo)) {
      return true;
    }
    
    // Un usuario puede editar su propio perfil
    return currentUser._id === user._id;
  };

  // Verificar permisos para gestionar estudiantes
  const canManageStudents = () => {
    if (!currentUser || !user) return false;
    
    // Solo para acudientes y solo admin/rector/administrativo pueden gestionar
    return user.tipo === 'ACUDIENTE' && 
           ['ADMIN', 'RECTOR', 'ADMINISTRATIVO'].includes(currentUser.tipo);
  };

  // Mostrar loading
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>👤 Detalle de Usuario</Text>
          <Text style={styles.headerSubtitle}>Cargando...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Cargando información del usuario...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Mostrar error
  if (error || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>👤 Detalle de Usuario</Text>
          <Text style={styles.headerSubtitle}>Error</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error || 'No se pudo cargar la información del usuario'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadUser}>
            <Text style={styles.retryButtonText}>🔄 Reintentar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.headerTitle}>👤 Detalle de Usuario</Text>
        <Text style={styles.headerSubtitle}>
          {getRoleLabel(user.tipo)}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Información principal del usuario */}
        <View style={styles.mainCard}>
          {/* Avatar y nombre */}
          <View style={styles.userHeader}>
            <View style={[
              styles.largeAvatar,
              { backgroundColor: ROLE_COLORS[user.tipo] }
            ]}>
              <Text style={styles.largeAvatarText}>
                {getInitials(user.nombre, user.apellidos)}
              </Text>
            </View>
            
            <View style={styles.userMainInfo}>
              <Text style={styles.fullName}>
                {user.nombre} {user.apellidos}
              </Text>
              
              <View style={[
                styles.roleChipLarge,
                { backgroundColor: ROLE_COLORS[user.tipo] + '20' }
              ]}>
                <Text style={styles.roleIconLarge}>{ROLE_ICONS[user.tipo]}</Text>
                <Text style={[
                  styles.roleTextLarge,
                  { color: ROLE_COLORS[user.tipo] }
                ]}>
                  {getRoleLabel(user.tipo)}
                </Text>
              </View>
              
              <View style={styles.statusContainer}>
                <View style={[
                  styles.statusDotLarge,
                  { backgroundColor: user.estado === 'ACTIVO' ? '#10b981' : '#ef4444' }
                ]} />
                <Text style={[
                  styles.statusText,
                  { color: user.estado === 'ACTIVO' ? '#10b981' : '#ef4444' }
                ]}>
                  {user.estado}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Información de contacto */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>📧 Información de Contacto</Text>
          
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => handleSendEmail(user.email)}
          >
            <View style={styles.contactIcon}>
              <Text style={styles.contactIconText}>✉️</Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Email</Text>
              <Text style={styles.contactValue}>{user.email}</Text>
            </View>
            <Text style={styles.contactChevron}>›</Text>
          </TouchableOpacity>
          
          {user.info_contacto?.telefono && (
            <TouchableOpacity 
              style={styles.contactItem}
              onPress={() => handleCallPhone(user.info_contacto.telefono)}
            >
              <View style={styles.contactIcon}>
                <Text style={styles.contactIconText}>📱</Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Teléfono</Text>
                <Text style={styles.contactValue}>{user.info_contacto.telefono}</Text>
              </View>
              <Text style={styles.contactChevron}>›</Text>
            </TouchableOpacity>
          )}
          
          {user.info_contacto?.direccion && (
            <View style={styles.contactItem}>
              <View style={styles.contactIcon}>
                <Text style={styles.contactIconText}>🏠</Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Dirección</Text>
                <Text style={styles.contactValue}>{user.info_contacto.direccion}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Información académica */}
        {user.info_academica && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>🎓 Información Académica</Text>
            
            {user.info_academica.grado && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Grado:</Text>
                <Text style={styles.infoValue}>{user.info_academica.grado}</Text>
              </View>
            )}
            
            {user.info_academica.cursos && user.info_academica.cursos.length > 0 && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Cursos:</Text>
                <Text style={styles.infoValue}>
                  {user.info_academica.cursos.length} curso(s) asignado(s)
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Estudiantes asociados (solo para acudientes) */}
        {user.tipo === 'ACUDIENTE' && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>👥 Estudiantes Asociados</Text>
              {canManageStudents() && (
                <TouchableOpacity
                  style={styles.manageButton}
                  onPress={() => navigation.navigate('ManageStudents', { userId: user._id })}
                >
                  <Text style={styles.manageButtonText}>Gestionar</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {associatedStudents.length > 0 ? (
              associatedStudents.map((student) => (
                <View key={student._id} style={styles.studentItem}>
                  <View style={[
                    styles.studentAvatar,
                    { backgroundColor: ROLE_COLORS[student.tipo] }
                  ]}>
                    <Text style={styles.studentAvatarText}>
                      {getInitials(student.nombre, student.apellidos)}
                    </Text>
                  </View>
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>
                      {student.nombre} {student.apellidos}
                    </Text>
                    <Text style={styles.studentEmail}>{student.email}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyStudents}>
                <Text style={styles.emptyStudentsText}>
                  No hay estudiantes asociados a este acudiente
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Información del sistema */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>⚙️ Información del Sistema</Text>
          
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Fecha de registro:</Text>
            <Text style={styles.infoValue}>
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : 'No disponible'}
            </Text>
          </View>
          
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>ID del usuario:</Text>
            <Text style={styles.infoValueMono}>{user._id}</Text>
          </View>
        </View>

        {/* Spacer para el FAB */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Acciones flotantes */}
      {canEdit() && (
        <TouchableOpacity
          style={styles.editFab}
          onPress={() => navigation.navigate('EditUser', { userId: user._id })}
        >
          <Text style={styles.editFabText}>✏️</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  // HEADER
  header: {
    backgroundColor: '#6366f1',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    color: 'white',
    fontWeight: '800',
    marginBottom: 6,
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  // LOADING
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
  // ERROR
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  retryButton: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  // TARJETAS
  mainCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  // HEADER DEL USUARIO
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  largeAvatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  largeAvatarText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
  },
  userMainInfo: {
    flex: 1,
  },
  fullName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  roleChipLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  roleIconLarge: {
    fontSize: 16,
    marginRight: 6,
  },
  roleTextLarge: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDotLarge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // SECCIONES
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  manageButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  manageButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  // CONTACTO
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactIconText: {
    fontSize: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
  },
  contactChevron: {
    fontSize: 18,
    color: '#cbd5e1',
  },
  // INFORMACIÓN
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  infoValueMono: {
    fontSize: 12,
    color: '#64748b',
    fontFamily: 'monospace',
    flex: 1,
    textAlign: 'right',
  },
  // ESTUDIANTES
  studentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
  },
  studentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  studentAvatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  studentEmail: {
    fontSize: 13,
    color: '#64748b',
  },
  emptyStudents: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyStudentsText: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
  },
  // SPACER Y FAB
  bottomSpacer: {
    height: 100,
  },
  editFab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  editFabText: {
    fontSize: 20,
  },
});

export default UserDetailScreen;