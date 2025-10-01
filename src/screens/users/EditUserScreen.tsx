// ========================================
// 📁 src/screens/users/EditUserScreen.tsx - SOLO SIN TELÉFONO
// ========================================
import React, { useState, useEffect,useCallback  } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  TextInput,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { User, UserRole, ROLE_COLORS } from '../../types/entities/user';
import userService from '../../services/users/userService';
import { useAuth } from '../../contexts/AuthContext';
import BackButton from '../../components/common/BackButton';

type RootStackParamList = {
  EditUser: { userId?: string };
  UserDetail: { userId: string };
  UsersManagement: undefined;
};

type EditUserRouteProp = RouteProp<RootStackParamList, 'EditUser'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// ✅ INTERFACE SIN TELÉFONO
interface UserFormData {
  nombre: string;
  apellidos: string;
  email: string;
  currentPassword: string;
  password: string;
  confirmPassword: string;
  tipo: UserRole;
  estado: 'ACTIVO' | 'INACTIVO';
}

// ✅ OPCIONES DE ROLES
const ROLE_OPTIONS: { value: UserRole; label: string; color: string }[] = [
  { value: 'RECTOR', label: 'Rector', color: ROLE_COLORS.RECTOR },
  { value: 'ADMIN', label: 'Administrador', color: ROLE_COLORS.ADMIN },
  { value: 'ADMINISTRATIVO', label: 'Administrativo', color: ROLE_COLORS.ADMINISTRATIVO },
  { value: 'DOCENTE', label: 'Docente', color: ROLE_COLORS.DOCENTE },
  { value: 'ACUDIENTE', label: 'Acudiente', color: ROLE_COLORS.ACUDIENTE },
  { value: 'ESTUDIANTE', label: 'Estudiante', color: ROLE_COLORS.ESTUDIANTE },
];

const EditUserScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<EditUserRouteProp>();
  const { user: currentUser } = useAuth();
  
  const userId = route.params?.userId;
  const isEditing = !!userId;
  const isCreating = !userId;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRoleSelector, setShowRoleSelector] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const isEditingOwnProfile = userId === currentUser?._id;
  //const isAdminRole = ['ADMIN', 'RECTOR', 'COORDINADOR', 'ADMINISTRATIVO'].includes(currentUser?.tipo || '');
  //const isAdminEditingOther = !isEditingOwnProfile && isAdminRole;

  // ✅ ESTADO DEL FORMULARIO SIN TELÉFONO
  const [formData, setFormData] = useState<UserFormData>({
    nombre: '',
    apellidos: '',
    email: '',
    currentPassword: '',
    password: '',
    confirmPassword: '',
    tipo: 'ESTUDIANTE',
    estado: 'ACTIVO',
  });

  const loadUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('✏️ EditUser - Cargando usuario para editar:', userId);
      
      const userData = await userService.getUserById(userId!);
      console.log('✅ EditUser - Usuario cargado:', userData.nombre);
      
      setUser(userData);
      
      // ✅ LLENAR FORMULARIO SIN TELÉFONO
      setFormData({
        nombre: userData.nombre || '',
        apellidos: userData.apellidos || '',
        email: userData.email || '',
        currentPassword: '',
        password: '',
        confirmPassword: '',
        tipo: userData.tipo,
        estado: (userData.estado === 'ACTIVO' || userData.estado === 'INACTIVO') ? userData.estado : 'ACTIVO',
      });
    } catch (err) {
      console.error('❌ EditUser - Error cargando usuario:', err);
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
  if (isEditing && userId) {
    loadUser();
  }
}, [isEditing, userId, loadUser]);

  const validateForm = (): string | null => {
    if (!formData.nombre.trim()) return 'El nombre es requerido';
    if (!formData.apellidos.trim()) return 'Los apellidos son requeridos';
    if (!formData.email.trim()) return 'El email es requerido';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) return 'Email inválido';
    
    // Validar contraseña solo al crear o si se quiere cambiar
    if (isCreating || formData.password) {
      if (formData.password.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
      if (formData.password !== formData.confirmPassword) return 'Las contraseñas no coinciden';
      
      if (isEditing && isEditingOwnProfile && !formData.currentPassword.trim()) {
        return 'La contraseña actual es requerida para cambiar tu contraseña';
      }
    }
    
    return null;
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      
      const validationError = validateForm();
      if (validationError) {
        Alert.alert('❌ Error de Validación', validationError);
        return;
      }
      
      console.log(isCreating ? '➕ EditUser - Creando usuario:' : '✏️ EditUser - Actualizando usuario:', formData.email);
      
      const userData: any = {
        nombre: formData.nombre.trim(),
        apellidos: formData.apellidos.trim(),
        email: formData.email.trim().toLowerCase(),
        tipo: formData.tipo,
        estado: formData.estado,
        escuelaId: currentUser?.escuelaId,
      };
      
      let result: User;
      
      if (isCreating) {
        // ✅ CREAR USUARIO - INCLUIR CONTRASEÑA (FUNCIONA PERFECTO)
        userData.password = formData.password;
        
        result = await userService.createUser(userData);
        console.log('✅ EditUser - Usuario creado exitosamente:', result._id);
        
        const displayName = (result.nombre && result.apellidos)
          ? `${result.nombre} ${result.apellidos}`
          : result.email || 'Usuario';
        
        Alert.alert(
          '✅ Usuario Creado', 
          `El usuario ${displayName} ha sido creado exitosamente.`,
          [
            {
              text: 'Ver Detalle',
              onPress: () => {
                if (result._id && result._id !== 'undefined') {
                  navigation.navigate('UserDetail', { userId: result._id });
                } else {
                  navigation.navigate('UsersManagement');
                }
              },
            },
            {
              text: 'Volver a Lista',
              onPress: () => navigation.navigate('UsersManagement'),
            },
          ]
        );
      } else {
        // ✅ ACTUALIZAR USUARIO - SOLO DATOS, SIN TOCAR CONTRASEÑA
        result = await userService.updateUser(userId!, userData);
        console.log('✅ EditUser - Usuario actualizado exitosamente');
        
        Alert.alert(
          '✅ Usuario Actualizado', 
          `Los datos de ${result.nombre} ${result.apellidos} han sido actualizados exitosamente.\n\n💡 Para cambiar la contraseña, el usuario debe hacerlo desde su perfil.`,
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
      
    } catch (err) {
      console.error('❌ EditUser - Error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error al guardar usuario';
      setError(errorMessage);
      Alert.alert('❌ Error al Guardar', errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const updateField = <K extends keyof UserFormData>(field: K, value: UserFormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderRoleSelector = () => (
    <View style={styles.roleSelector}>
      <Text style={styles.roleSelectorTitle}>Seleccionar Rol:</Text>
      {ROLE_OPTIONS.map((role) => (
        <TouchableOpacity
          key={role.value}
          style={[
            styles.roleOption,
            formData.tipo === role.value && [
              styles.roleOptionSelected,
              { borderColor: role.color }
            ]
          ]}
          onPress={() => {
            updateField('tipo', role.value);
            setShowRoleSelector(false);
          }}
        >
          <View style={[styles.roleIndicator, { backgroundColor: role.color }]} />
          <Text style={[
            styles.roleOptionText,
            formData.tipo === role.value && { color: role.color, fontWeight: '600' }
          ]}>
            {role.label}
          </Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity
        style={styles.roleCancelButton}
        onPress={() => setShowRoleSelector(false)}
      >
        <Text style={styles.roleCancelText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>✏️ {isEditing ? 'Editar Usuario' : 'Crear Usuario'}</Text>
          <Text style={styles.headerSubtitle}>Cargando...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Cargando información...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.headerTitle}>
          {isEditing ? '✏️ Editar Usuario' : '➕ Crear Usuario'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {isEditing ? user?.email : 'Nuevo usuario del sistema'}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>👤 Información Personal</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nombre *</Text>
            <TextInput
              style={styles.textInput}
              value={formData.nombre}
              onChangeText={(value) => updateField('nombre', value)}
              placeholder="Nombre del usuario"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Apellidos *</Text>
            <TextInput
              style={styles.textInput}
              value={formData.apellidos}
              onChangeText={(value) => updateField('apellidos', value)}
              placeholder="Apellidos del usuario"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email *</Text>
            <TextInput
              style={styles.textInput}
              value={formData.email}
              onChangeText={(value) => updateField('email', value)}
              placeholder="correo@ejemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        {/* ✅ CONTRASEÑA - SOLO VISIBLE AL CREAR USUARIOS */}
        {isCreating && (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>🔒 Contraseña</Text>
            
            <View style={styles.passwordNote}>
              <Text style={styles.passwordNoteText}>
                🔐 La contraseña se encriptará automáticamente en el servidor
              </Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contraseña *</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={formData.password}
                  onChangeText={(value) => updateField('password', value)}
                  placeholder="Contraseña"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.passwordToggle}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.passwordToggleText}>
                    {showPassword ? '🙈' : '👁️'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirmar Contraseña *</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={formData.confirmPassword}
                  onChangeText={(value) => updateField('confirmPassword', value)}
                  placeholder="Confirmar contraseña"
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.passwordToggle}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Text style={styles.passwordToggleText}>
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>⚙️ Configuración del Sistema</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Rol del Usuario *</Text>
            <TouchableOpacity
              style={styles.roleButton}
              onPress={() => setShowRoleSelector(true)}
            >
              <View style={[
                styles.roleIndicator,
                { backgroundColor: ROLE_COLORS[formData.tipo] }
              ]} />
              <Text style={styles.roleButtonText}>
                {ROLE_OPTIONS.find(r => r.value === formData.tipo)?.label}
              </Text>
              <Text style={styles.roleChevron}>›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Estado</Text>
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>
                {formData.estado === 'ACTIVO' ? 'Activo' : 'Inactivo'}
              </Text>
              <Switch
                value={formData.estado === 'ACTIVO'}
                onValueChange={(value) => updateField('estado', value ? 'ACTIVO' : 'INACTIVO')}
                trackColor={{ false: '#ef4444', true: '#10b981' }}
                thumbColor="#ffffff"
              />
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {showRoleSelector && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {renderRoleSelector()}
          </View>
        </View>
      )}

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEditing ? 'Actualizar' : 'Crear Usuario'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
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
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    fontSize: 14,
    color: '#dc2626',
    textAlign: 'center',
    lineHeight: 20,
  },
  formCard: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
  },
  passwordNote: {
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#0369a1',
  },
  passwordNoteText: {
    fontSize: 13,
    color: '#0369a1',
    fontWeight: '500',
    lineHeight: 18,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
  },
  passwordToggle: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  passwordToggleText: {
    fontSize: 18,
  },
  roleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  roleIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  roleButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
  },
  roleChevron: {
    fontSize: 18,
    color: '#9ca3af',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  switchLabel: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    margin: 20,
    maxHeight: '80%',
  },
  roleSelector: {
    padding: 20,
    minWidth: 280,
  },
  roleSelectorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
    textAlign: 'center',
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  roleOptionSelected: {
    backgroundColor: '#f8fafc',
  },
  roleOptionText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  roleCancelButton: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  roleCancelText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 20,
  },
});

export default EditUserScreen;