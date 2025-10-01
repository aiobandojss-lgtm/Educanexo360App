// ========================================
// 📁 src/screens/users/UsersManagementScreen.tsx - ARREGLO SIMPLE DEL REFRESH
// ========================================
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { User, UserRole, ROLE_COLORS, ROLE_ICONS } from '../../types/entities/user';
import userService from '../../services/users/userService';
import { useAuth } from '../../contexts/AuthContext';
import BackButton from '../../components/common/BackButton';
import EmptyState from '../../components/common/EmptyState';

type RootStackParamList = {
  UserDetail: { userId: string };
  EditUser: { userId: string };
  ManageStudents: { userId: string };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const UsersManagementScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user: currentUser } = useAuth();
  
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<UserRole | 'ALL'>('ALL');
  const [error, setError] = useState<string | null>(null);

  // ✅ SANITIZACIÓN SIMPLE - SIN COMPLICACIONES
  const sanitizeUsers = (usersData: any[]): User[] => {
    if (!Array.isArray(usersData)) {
      console.warn('⚠️ Users data no es un array:', usersData);
      return [];
    }
    
    return usersData.filter(user => {
      // ✅ VALIDACIÓN MÍNIMA - SOLO LO ESENCIAL
      return user && 
             user._id && 
             user.nombre && 
             user.apellidos && 
             user.email && 
             user.tipo;
    });
  };

  // ✅ LOAD USERS SIMPLIFICADO
  const loadUsers = useCallback(async () => {
    try {
      console.log('👥 Cargando usuarios...');
      setError(null);
      
      const usersData = await userService.getUsers();
      console.log('✅ Usuarios recibidos del backend:', usersData.length);
      
      // ✅ SANITIZACIÓN SIMPLE
      const cleanUsers = sanitizeUsers(usersData);
      console.log('✅ Usuarios después de sanitizar:', cleanUsers.length);
      
      setUsers(cleanUsers);
    } catch (err) {
      console.error('❌ Error cargando usuarios:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar usuarios';
      setError(errorMessage);
      
      Alert.alert('❌ Error', errorMessage, [
        {
          text: 'Reintentar',
          onPress: () => loadUsers(),
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ✅ FILTROS SIMPLES
  const getFiltersWithCount = useCallback(() => {
    const filters = [
      { key: 'ALL' as const, label: 'Todos', icon: '👥' },
      { key: 'RECTOR' as const, label: 'Rectores', icon: '👑' },
      { key: 'ADMIN' as const, label: 'Admins', icon: '⚙️' },
      { key: 'ADMINISTRATIVO' as const, label: 'Admin.', icon: '📋' },
      { key: 'DOCENTE' as const, label: 'Docentes', icon: '👩‍🏫' },
      { key: 'ACUDIENTE' as const, label: 'Acudientes', icon: '👨‍👩‍👧‍👦' },
      { key: 'ESTUDIANTE' as const, label: 'Estudiantes', icon: '🎓' },
    ];

    return filters.map(filter => ({
      ...filter,
      count: filter.key === 'ALL' 
        ? users.length 
        : users.filter(u => u.tipo === filter.key).length
    }));
  }, [users]);

  // ✅ FILTRAR USUARIOS SIMPLE
  useEffect(() => {
    let filtered = [...users];

    if (selectedFilter !== 'ALL') {
      filtered = filtered.filter(user => user.tipo === selectedFilter);
    }

    if (searchQuery.trim()) {
      const search = searchQuery.toLowerCase();
      filtered = filtered.filter(user => 
        user.nombre.toLowerCase().includes(search) ||
        user.apellidos.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
      );
    }

    setFilteredUsers(filtered);
  }, [users, selectedFilter, searchQuery]);

  // ✅ REFRESH AL ENFOCAR LA PANTALLA - SIEMPRE
  useFocusEffect(
    useCallback(() => {
      console.log('🔄 Pantalla enfocada - Refrescando usuarios...');
      loadUsers();
    }, [loadUsers])
  );

  // ✅ LOAD INICIAL
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const getInitials = (nombre: string, apellidos: string) => {
    return `${nombre.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  };

  const getRoleLabel = (tipo: UserRole) => {
    const labels = {
      RECTOR: 'Rector',
      ADMIN: 'Administrador', 
      ADMINISTRATIVO: 'Administrativo',
      DOCENTE: 'Docente',
      ESTUDIANTE: 'Estudiante',
      ACUDIENTE: 'Acudiente',
    };
    return labels[tipo] || tipo;
  };

  const handleUserPress = (user: User) => {
    navigation.navigate('UserDetail', { userId: user._id });
  };

  // ✅ RENDER FILTER CHIP SIMPLE
  const renderFilterChip = (filter: any) => (
    <TouchableOpacity
      key={filter.key}
      style={[
        styles.filterChip,
        selectedFilter === filter.key && styles.selectedChip
      ]}
      onPress={() => setSelectedFilter(filter.key)}
    >
      <Text style={styles.chipIcon}>{filter.icon}</Text>
      <View style={styles.chipContent}>
        <Text style={[
          styles.chipText,
          selectedFilter === filter.key && styles.selectedChipText
        ]}>
          {filter.label}
        </Text>
        <Text style={[
          styles.chipCount,
          selectedFilter === filter.key && styles.selectedChipCount
        ]}>
          {filter.count}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // ✅ RENDER USER CARD SIMPLE
  const renderUserCard = ({ item: user }: { item: User }) => {
    const roleColor = ROLE_COLORS[user.tipo] || '#6366f1';
    const roleIcon = ROLE_ICONS[user.tipo] || '👤';

    return (
      <TouchableOpacity
        style={styles.userCard}
        onPress={() => handleUserPress(user)}
      >
        <View style={styles.userContent}>
          <View style={[styles.avatar, { backgroundColor: roleColor }]}>
            <Text style={styles.avatarText}>
              {getInitials(user.nombre, user.apellidos)}
            </Text>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>
              {user.nombre} {user.apellidos}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {user.email}
            </Text>
            
            <View style={styles.roleChip}>
              <Text style={styles.roleIcon}>{roleIcon}</Text>
              <Text style={[styles.roleText, { color: roleColor }]}>
                {getRoleLabel(user.tipo)}
              </Text>
            </View>
          </View>

          <View style={styles.statusIndicator}>
            <View style={[
              styles.statusDot,
              { backgroundColor: user.estado === 'ACTIVO' ? '#10b981' : '#ef4444' }
            ]} />
            <Text style={styles.chevron}>›</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>👥 Gestión de Usuarios</Text>
          <Text style={styles.headerSubtitle}>Cargando...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Cargando usuarios...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const filtersWithCount = getFiltersWithCount();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.headerTitle}>👥 Gestión de Usuarios</Text>
        <Text style={styles.headerSubtitle}>
          {filteredUsers.length} usuario{filteredUsers.length !== 1 ? 's' : ''} encontrado{filteredUsers.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.content}>
        {/* Barra de búsqueda */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Buscar por nombre, email..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
        </View>

        {/* Filtros */}
        <View style={styles.filtersSection}>
          <Text style={styles.filtersTitle}>Filtrar por rol:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersContainer}
            contentContainerStyle={styles.filtersContent}
          >
            {filtersWithCount.map(renderFilterChip)}
          </ScrollView>
        </View>

        {/* Error */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadUsers}>
              <Text style={styles.retryButtonText}>🔄 Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Lista de usuarios */}
        {filteredUsers.length > 0 ? (
          <FlatList
            data={filteredUsers}
            renderItem={renderUserCard}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.usersList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#6366f1']}
                tintColor="#6366f1"
              />
            }
          />
        ) : (
          <EmptyState
            icon="👥"
            title="No hay usuarios"
            description={
              searchQuery 
                ? "No se encontraron usuarios con ese criterio"
                : error 
                  ? "Error al cargar usuarios"
                  : "Aún no hay usuarios registrados"
            }
          />
        )}
      </View>

      {/* FAB para crear usuario */}
      {(['ADMIN', 'RECTOR', 'ADMINISTRATIVO'].includes(currentUser?.tipo || '')) && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('EditUser', { userId: undefined })}
        >
          <Text style={styles.fabText}>+</Text>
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
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filtersSection: {
    marginBottom: 20,
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filtersContainer: {
    flexGrow: 0,
  },
  filtersContent: {
    paddingHorizontal: 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedChip: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  chipIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  chipContent: {
    alignItems: 'center',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  selectedChipText: {
    color: 'white',
  },
  chipCount: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6b7280',
    marginTop: 1,
  },
  selectedChipCount: {
    color: 'rgba(255,255,255,0.9)',
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#dc2626',
    marginBottom: 12,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  usersList: {
    paddingBottom: 120,
  },
  userCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  userContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 8,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  roleIcon: {
    fontSize: 10,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusIndicator: {
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chevron: {
    fontSize: 20,
    color: '#cbd5e1',
    fontWeight: '300',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: {
    fontSize: 28,
    color: 'white',
    fontWeight: '300',
  },
});

export default UsersManagementScreen;