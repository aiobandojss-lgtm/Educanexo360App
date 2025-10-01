// ========================================
// 📁 src/screens/courses/CoursesScreen.tsx - FILTROS ARREGLADOS SIGUIENDO EL PATRÓN DE USUARIOS
// ========================================
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { courseService, Course } from "../../services/courses/courseService";
import BackButton from "../../components/common/BackButton";

// 🎯 FILTROS DISPONIBLES
const NIVEL_FILTERS = [
  { key: "Todos", value: null },
  { key: "Preescolar", value: "PREESCOLAR" },
  { key: "Primaria", value: "PRIMARIA" },
  { key: "Secundaria", value: "SECUNDARIA" },
  { key: "Media", value: "MEDIA" },
];

const JORNADA_FILTERS = [
  { key: "Todas", value: null },
  { key: "Matutina", value: "MATUTINA" },
  { key: "Vespertina", value: "VESPERTINA" },
  { key: "Nocturna", value: "NOCTURNA" },
  { key: "Completa", value: "COMPLETA" },
];

const CoursesScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  
  // 📊 ESTADO PRINCIPAL - SIGUIENDO EL PATRÓN DE USUARIOS
  const [allCourses, setAllCourses] = useState<Course[]>([]); // TODOS los cursos del backend
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]); // Cursos filtrados localmente
  const [searchQuery, setSearchQuery] = useState("");
  const [activeNivelFilter, setActiveNivelFilter] = useState("Todos");
  const [activeJornadaFilter, setActiveJornadaFilter] = useState("Todas");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔑 PERMISOS
  const canViewCourses = ["RECTOR", "ADMIN", "ADMINISTRATIVO", "DOCENTE", "COORDINADOR"].includes(user?.tipo as string);

  console.log("🎓 CURSOS - Usuario actual:", {
    existe: !!user,
    nombre: user?.nombre,
    tipo: user?.tipo,
    puedeVer: canViewCourses,
  });

  // 🔄 FUNCIÓN PARA CARGAR TODOS LOS CURSOS (SIN FILTROS EN BACKEND)
  const loadAllCourses = useCallback(async () => {
    try {
      console.log('🚀 Cargando TODOS los cursos desde el backend...');
      setError(null);
      
      // OBTENER TODOS LOS CURSOS SIN FILTROS - COMO HACE USUARIOS
      const result = await courseService.getCourses({
        limite: 1000 // Obtener muchos cursos de una vez
      });
      
      console.log(`✅ ${result.cursos.length} cursos obtenidos del backend`);
      setAllCourses(result.cursos);
      
    } catch (error: any) {
      console.error('❌ Error cargando cursos:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error al cargar cursos';
      setError(errorMessage);
      
      Alert.alert('❌ Error', errorMessage, [
        {
          text: 'Reintentar',
          onPress: () => loadAllCourses(),
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // 🎛️ FILTRAR CURSOS LOCALMENTE - IGUAL QUE USUARIOS
  useEffect(() => {
    console.log('🎛️ Aplicando filtros localmente...', {
      totalCursos: allCourses.length,
      nivelFiltro: activeNivelFilter,
      jornadaFiltro: activeJornadaFilter,
      busqueda: searchQuery
    });

    let filtered = [...allCourses];

    // Filtro por nivel
    if (activeNivelFilter !== "Todos") {
      const nivelFilter = NIVEL_FILTERS.find(f => f.key === activeNivelFilter);
      if (nivelFilter?.value) {
        filtered = filtered.filter(course => course.nivel === nivelFilter.value);
        console.log(`🏫 Después de filtrar por nivel ${nivelFilter.value}:`, filtered.length);
      }
    }

    // Filtro por jornada
    if (activeJornadaFilter !== "Todas") {
      const jornadaFilter = JORNADA_FILTERS.find(f => f.key === activeJornadaFilter);
      if (jornadaFilter?.value) {
        filtered = filtered.filter(course => course.jornada === jornadaFilter.value);
        console.log(`🕐 Después de filtrar por jornada ${jornadaFilter.value}:`, filtered.length);
      }
    }

    // Filtro por búsqueda
    if (searchQuery.trim()) {
      const search = searchQuery.toLowerCase();
      filtered = filtered.filter(course => 
        course.nombre.toLowerCase().includes(search) ||
        course.nivel.toLowerCase().includes(search) ||
        (course.director_grupo?.nombre || '').toLowerCase().includes(search) ||
        (course.director_grupo?.apellidos || '').toLowerCase().includes(search) ||
        (course.grado || '').toLowerCase().includes(search) ||
        (course.grupo || '').toLowerCase().includes(search)
      );
      console.log(`🔍 Después de filtrar por búsqueda "${searchQuery}":`, filtered.length);
    }

    setFilteredCourses(filtered);
    console.log(`📊 Resultado final: ${filtered.length} cursos filtrados de ${allCourses.length} totales`);
  }, [allCourses, activeNivelFilter, activeJornadaFilter, searchQuery]);

  // 🔄 REFRESH AL ENFOCAR LA PANTALLA - COMO EN USUARIOS
  useFocusEffect(
    useCallback(() => {
      if (canViewCourses) {
        console.log('🔄 Pantalla enfocada - Refrescando cursos...');
        loadAllCourses();
      }
    }, [loadAllCourses, canViewCourses])
  );

  // 🚀 CARGA INICIAL
  useEffect(() => {
    if (canViewCourses) {
      loadAllCourses();
    }
  }, [loadAllCourses, canViewCourses]);

  // 🔄 HANDLE REFRESH
  const handleRefresh = useCallback(() => {
    console.log('🔄 Refresh manual solicitado');
    setIsRefreshing(true);
    loadAllCourses();
  }, [loadAllCourses]);

  // 🎛️ HANDLE FILTER CHANGES - SIMPLE Y DIRECTO
  const handleNivelFilterChange = (filter: string) => {
    console.log('🏫 Cambiando filtro de nivel a:', filter);
    setActiveNivelFilter(filter);
  };

  const handleJornadaFilterChange = (filter: string) => {
    console.log('🕐 Cambiando filtro de jornada a:', filter);
    setActiveJornadaFilter(filter);
  };

  // 📊 OBTENER FILTROS CON CONTEO - COMO EN USUARIOS
  const getFiltersWithCount = useCallback((filterType: 'nivel' | 'jornada') => {
    const filters = filterType === 'nivel' ? NIVEL_FILTERS : JORNADA_FILTERS;
    
    return filters.map(filter => ({
      ...filter,
      count: filter.key === 'Todos' || filter.key === 'Todas'
        ? allCourses.length 
        : allCourses.filter(course => {
            if (filterType === 'nivel') {
              return course.nivel === filter.value;
            } else {
              return course.jornada === filter.value;
            }
          }).length
    }));
  }, [allCourses]);

  // 🎨 UTILIDADES DE DISEÑO
  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'PREESCOLAR': return '#FF6B6B';
      case 'PRIMARIA': return '#4ECDC4';
      case 'SECUNDARIA': return '#45B7D1';
      case 'MEDIA': return '#96CEB4';
      default: return colors.surface.onSurfaceVariant;
    }
  };

  const getNivelIcon = (nivel: string) => {
    switch (nivel) {
      case 'PREESCOLAR': return '🧸';
      case 'PRIMARIA': return '📚';
      case 'SECUNDARIA': return '🎓';
      case 'MEDIA': return '🎯';
      default: return '📖';
    }
  };

  const getJornadaIcon = (jornada?: string) => {
    switch (jornada) {
      case 'MATUTINA': return '🌅';
      case 'VESPERTINA': return '🌇';
      case 'NOCTURNA': return '🌙';
      case 'COMPLETA': return '☀️';
      default: return '⏰';
    }
  };

  // 🚫 SI NO TIENE PERMISOS
  if (!canViewCourses) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🎓 Gestión de Cursos</Text>
          <Text style={styles.headerSubtitle}>Acceso restringido</Text>
        </View>
        
        <View style={styles.restrictedContainer}>
          <Text style={styles.restrictedIcon}>🔒</Text>
          <Text style={styles.restrictedTitle}>Acceso Restringido</Text>
          <Text style={styles.restrictedSubtitle}>
            Esta sección está disponible solo para personal administrativo y docente.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ⏳ LOADING STATE
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>🎓 Gestión de Cursos</Text>
          <Text style={styles.headerSubtitle}>Cargando...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando cursos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const nivelFiltersWithCount = getFiltersWithCount('nivel');
  const jornadaFiltersWithCount = getFiltersWithCount('jornada');

  return (
    <SafeAreaView style={styles.container}>
      {/* 📌 HEADER ESTANDARIZADO */}
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.headerTitle}>🎓 Gestión de Cursos</Text>
        <Text style={styles.headerSubtitle}>
          {filteredCourses.length} curso{filteredCourses.length !== 1 ? 's' : ''} encontrado{filteredCourses.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* 📋 CONTENIDO PRINCIPAL */}
      <View style={{ flex: 1 }}>
        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {/* 🔍 SECCIÓN DE BÚSQUEDA */}
          <View style={styles.searchSection}>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar cursos, docentes..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor={colors.surface.onSurfaceVariant}
                returnKeyType="search"
              />
            </View>

            {/* 🎛️ FILTROS POR NIVEL */}
            <Text style={styles.filterTitle}>Filtrar por Nivel:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filtersContainer}
            >
              {nivelFiltersWithCount.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterChip,
                    activeNivelFilter === filter.key && styles.filterChipActive,
                  ]}
                  onPress={() => handleNivelFilterChange(filter.key)}
                >
                  <View style={styles.chipContent}>
                    <Text style={[
                      styles.filterText,
                      activeNivelFilter === filter.key && styles.filterTextActive,
                    ]}>
                      {filter.key}
                    </Text>
                    <Text style={[
                      styles.chipCount,
                      activeNivelFilter === filter.key && styles.selectedChipCount,
                    ]}>
                      {filter.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* 🕐 FILTROS POR JORNADA */}
            <Text style={styles.filterTitle}>Filtrar por Jornada:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filtersContainer}
            >
              {jornadaFiltersWithCount.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterChip,
                    activeJornadaFilter === filter.key && styles.filterChipActive,
                  ]}
                  onPress={() => handleJornadaFilterChange(filter.key)}
                >
                  <View style={styles.chipContent}>
                    <Text style={[
                      styles.filterText,
                      activeJornadaFilter === filter.key && styles.filterTextActive,
                    ]}>
                      {filter.key}
                    </Text>
                    <Text style={[
                      styles.chipCount,
                      activeJornadaFilter === filter.key && styles.selectedChipCount,
                    ]}>
                      {filter.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* ❌ ERROR STATE */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={loadAllCourses}>
                <Text style={styles.retryButtonText}>🔄 Reintentar</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* 📚 LISTA DE CURSOS */}
          <View style={styles.coursesSection}>
            {filteredCourses.map((course) => (
              <TouchableOpacity
                key={course._id}
                style={styles.courseCard}
                onPress={() => navigation.navigate('CourseDetail' as any, { id: course._id })}
              >
                {/* 📌 HEADER DEL CURSO */}
                <View style={styles.courseHeader}>
                  <View style={styles.courseInfo}>
                    <Text style={styles.courseIcon}>
                      {getNivelIcon(course.nivel)}
                    </Text>
                    <View style={styles.courseTitleContainer}>
                      <Text style={styles.courseName}>{course.nombre}</Text>
                      <Text style={styles.courseGrade}>
                        {courseService.getGradeDisplay(course)}
                      </Text>
                    </View>
                  </View>
                  
                  <View
                    style={[
                      styles.nivelBadge,
                      { backgroundColor: getNivelColor(course.nivel) },
                    ]}
                  >
                    <Text style={styles.nivelText}>
                      {courseService.getNivelLabel(course.nivel)}
                    </Text>
                  </View>
                </View>

                {/* 📊 INFORMACIÓN DEL CURSO */}
                <View style={styles.courseDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailIcon}>👩‍🏫</Text>
                    <Text style={styles.detailText}>
                      {courseService.getDirectorName(course.director_grupo)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailIcon}>👥</Text>
                    <Text style={styles.detailText}>
                      {courseService.getStudentCount(course)} estudiantes
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailIcon}>📚</Text>
                    <Text style={styles.detailText}>
                      {courseService.getSubjectCount(course)} asignaturas
                    </Text>
                  </View>

                  {course.jornada && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailIcon}>
                        {getJornadaIcon(course.jornada)}
                      </Text>
                      <Text style={styles.detailText}>
                        {courseService.getJornadaLabel(course.jornada)}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 📅 FOOTER CON AÑO ACADÉMICO */}
                <View style={styles.courseFooter}>
                  <Text style={styles.academicYear}>
                    📅 {course.año_academico || 'Año no especificado'}
                  </Text>
                  
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: course.estado === 'ACTIVO' ? colors.success : colors.error }
                  ]}>
                    <Text style={styles.statusText}>{course.estado}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* 🔍 ESTADO VACÍO */}
          {!isLoading && filteredCourses.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🎓</Text>
              <Text style={styles.emptyTitle}>No se encontraron cursos</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery || activeNivelFilter !== "Todos" || activeJornadaFilter !== "Todas"
                  ? "Intenta con otros términos de búsqueda o filtros"
                  : error 
                    ? "Error al cargar cursos"
                    : "No hay cursos disponibles"}
              </Text>
              
              {/* Botón para limpiar filtros */}
              {(searchQuery || activeNivelFilter !== "Todos" || activeJornadaFilter !== "Todas") && (
                <TouchableOpacity
                  style={styles.clearFiltersButton}
                  onPress={() => {
                    console.log('🧹 Limpiando todos los filtros');
                    setSearchQuery("");
                    setActiveNivelFilter("Todos");
                    setActiveJornadaFilter("Todas");
                  }}
                >
                  <Text style={styles.clearFiltersText}>🧹 Limpiar filtros</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// 🎨 ESTILOS (MANTENER LOS MISMOS + AGREGAR NUEVOS)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  // 📌 HEADER ESTANDARIZADO
  header: {
    backgroundColor: "#6366f1",
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    color: "white",
    fontWeight: "800",
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "white",
    opacity: 0.9,
    fontWeight: "500",
  },
  
  // 🔒 ACCESO RESTRINGIDO
  restrictedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  restrictedIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  restrictedTitle: {
    ...typography.h2,
    color: colors.surface.onSurface,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  restrictedSubtitle: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 22,
  },

  // 📋 CONTENIDO
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  
  // 🔍 BÚSQUEDA
  searchSection: {
    paddingVertical: spacing.lg,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
    marginBottom: spacing.lg,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body1,
    color: colors.surface.onSurface,
  },

  // 🎛️ FILTROS - COPIADO DE USUARIOS
  filterTitle: {
    ...typography.body2,
    color: colors.surface.onSurface,
    fontWeight: '600',
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  filtersContainer: {
    flexDirection: "row",
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.white,
    borderRadius: 20,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipContent: {
    alignItems: 'center',
  },
  filterText: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    fontWeight: "600",
  },
  filterTextActive: {
    color: colors.white,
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

  // ⏳ LOADING
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    textAlign: 'center',
  },

  // ❌ ERROR - COPIADO DE USUARIOS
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

  // 📚 CURSOS
  coursesSection: {
    paddingBottom: 120,
  },
  courseCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  
  // 📌 HEADER DEL CURSO
  courseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  courseInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  courseIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  courseTitleContainer: {
    flex: 1,
  },
  courseName: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: "700",
    marginBottom: 2,
  },
  courseGrade: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    fontWeight: "600",
  },
  nivelBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nivelText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: "600",
    fontSize: 11,
  },

  // 📊 DETALLES
  courseDetails: {
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  detailIcon: {
    fontSize: 14,
    marginRight: spacing.sm,
    width: 20,
  },
  detailText: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
    flex: 1,
  },

  // 📅 FOOTER
  courseFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
    paddingTop: spacing.sm,
  },
  academicYear: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: "600",
    fontSize: 10,
  },

  // 🔍 ESTADO VACÍO
  emptyState: {
    alignItems: "center",
    paddingVertical: spacing.xl * 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  clearFiltersButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  clearFiltersText: {
    color: colors.white,
    fontWeight: "600",
    ...typography.body2,
  },
});

export default CoursesScreen;