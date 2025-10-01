// ========================================
// 📁 src/screens/courses/CourseDetailScreen.tsx - DETALLE DEL CURSO ARREGLADO
// ========================================
import React, { useState, useEffect, useCallback  } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
  //Dimensions,
} from "react-native";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";
import { 
  courseService, 
  Course, 
  Student, 
  Subject 
} from "../../services/courses/courseService";
import BackButton from "../../components/common/BackButton";

// 🎯 TIPOS DE NAVEGACIÓN
type CourseDetailRouteProp = RouteProp<{ CourseDetail: { id: string } }, 'CourseDetail'>;

// 📑 TIPOS DE PESTAÑAS
type TabType = 'info' | 'students' | 'subjects';

const CourseDetailScreen: React.FC = () => {
  const route = useRoute<CourseDetailRouteProp>();
  const navigation = useNavigation();
  const { id: courseId } = route.params;

  // 📊 ESTADO PRINCIPAL
  const [course, setCourse] = useState<Course | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  console.log("📚 DETALLE DE CURSO - ID:", courseId);

  // 📖 CARGAR DATOS DEL CURSO
  const loadCourseData = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log("🔍 Cargando datos del curso:", courseId);

      const courseData = await courseService.getCourseById(courseId);
      
      if (courseData) {
        setCourse(courseData);
        console.log("✅ Curso cargado:", courseData.nombre);
        console.log("📊 Estadísticas del curso:", {
          estudiantes: courseData.estudiantesCount,
          asignaturas: courseData.asignaturasCount
        });
      } else {
        throw new Error('Curso no encontrado');
      }
    } catch (error) {
      console.error('❌ Error cargando curso:', error);
      Alert.alert('Error', 'No se pudo cargar la información del curso');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [courseId, navigation]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  // 👥 CARGAR ESTUDIANTES
  const loadStudents = async () => {
    if (students.length > 0) return; // Ya cargados
    
    try {
      setLoadingStudents(true);
      console.log("🔍 Cargando estudiantes del curso:", courseId);
      
      const studentsData = await courseService.getCourseStudents(courseId);
      setStudents(studentsData);
      
      console.log(`✅ ${studentsData.length} estudiantes cargados`);
      
      // Actualizar el conteo en el curso si es diferente
      if (course && course.estudiantesCount !== studentsData.length) {
        setCourse(prev => prev ? { ...prev, estudiantesCount: studentsData.length } : null);
      }
    } catch (error) {
      console.error('❌ Error cargando estudiantes:', error);
      Alert.alert('Error', 'No se pudieron cargar los estudiantes');
    } finally {
      setLoadingStudents(false);
    }
  };

  // 📚 CARGAR ASIGNATURAS
  const loadSubjects = async () => {
    if (subjects.length > 0) return; // Ya cargadas
    
    try {
      setLoadingSubjects(true);
      console.log("🔍 Cargando asignaturas del curso:", courseId);
      
      const subjectsData = await courseService.getCourseSubjects(courseId);
      setSubjects(subjectsData);
      
      console.log(`✅ ${subjectsData.length} asignaturas cargadas`);
      
      // Actualizar el conteo en el curso si es diferente
      if (course && course.asignaturasCount !== subjectsData.length) {
        setCourse(prev => prev ? { ...prev, asignaturasCount: subjectsData.length } : null);
      }
    } catch (error) {
      console.error('❌ Error cargando asignaturas:', error);
      Alert.alert('Error', 'No se pudieron cargar las asignaturas');
    } finally {
      setLoadingSubjects(false);
    }
  };

  // 📑 MANEJAR CAMBIO DE PESTAÑA
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    
    // Cargar datos bajo demanda
    if (tab === 'students' && students.length === 0) {
      loadStudents();
    } else if (tab === 'subjects' && subjects.length === 0) {
      loadSubjects();
    }
  };

  // 🎨 OBTENER COLOR POR NIVEL
  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'PREESCOLAR': return '#FF6B6B';
      case 'PRIMARIA': return '#4ECDC4';
      case 'SECUNDARIA': return '#45B7D1';
      case 'MEDIA': return '#96CEB4';
      default: return colors.surface.onSurfaceVariant;
    }
  };

  // 🏷️ OBTENER ICONO POR NIVEL
  const getNivelIcon = (nivel: string) => {
    switch (nivel) {
      case 'PREESCOLAR': return '🧸';
      case 'PRIMARIA': return '📚';
      case 'SECUNDARIA': return '🎓';
      case 'MEDIA': return '🎯';
      default: return '📖';
    }
  };

  // 👤 RENDERIZAR ESTUDIANTE
  const renderStudent = ({ item: student }: { item: Student }) => (
    <View style={styles.studentCard}>
      <View style={styles.studentAvatar}>
        <Text style={styles.studentInitials}>
          {student.nombre.charAt(0)}{student.apellidos.charAt(0)}
        </Text>
      </View>
      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>
          {student.nombre} {student.apellidos}
        </Text>
        <Text style={styles.studentEmail}>{student.email}</Text>
        {student.genero && (
          <Text style={styles.studentGender}>
            {student.genero === 'M' ? '👨‍🎓' : '👩‍🎓'} {student.genero === 'M' ? 'Masculino' : 'Femenino'}
          </Text>
        )}
      </View>
    </View>
  );

  // 📖 RENDERIZAR ASIGNATURA
  const renderSubject = ({ item: subject }: { item: Subject }) => (
    <View style={styles.subjectCard}>
      <View style={styles.subjectHeader}>
        <View style={styles.subjectTitleContainer}>
          <Text style={styles.subjectName}>{subject.nombre}</Text>
          {subject.codigo && (
            <Text style={styles.subjectCode}>{subject.codigo}</Text>
          )}
        </View>
        {subject.creditos && (
          <View style={styles.creditsBadge}>
            <Text style={styles.creditsText}>{subject.creditos} créditos</Text>
          </View>
        )}
      </View>
      
      <View style={styles.subjectDetails}>
        <View style={styles.teacherInfo}>
          <Text style={styles.teacherIcon}>👩‍🏫</Text>
          <Text style={styles.teacherName}>
            {subject.docente 
              ? `${subject.docente.nombre} ${subject.docente.apellidos}`
              : 'Docente no asignado'
            }
          </Text>
        </View>
        
        {subject.intensidadHoraria && (
          <View style={styles.hoursInfo}>
            <Text style={styles.hoursIcon}>⏰</Text>
            <Text style={styles.hoursText}>
              {subject.intensidadHoraria} horas semanales
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  // ⏳ LOADING STATE
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>Cargando curso...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando información del curso...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ❌ ERROR STATE
  if (!course) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.headerTitle}>Error</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorTitle}>Curso no encontrado</Text>
          <Text style={styles.errorSubtitle}>
            No se pudo cargar la información del curso solicitado.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 📌 HEADER */}
      <View style={[styles.header, { backgroundColor: getNivelColor(course.nivel) }]}>
        <BackButton />
        <View style={styles.headerContent}>
          <Text style={styles.headerIcon}>{getNivelIcon(course.nivel)}</Text>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>{course.nombre}</Text>
            <Text style={styles.headerSubtitle}>
              {courseService.getNivelLabel(course.nivel)} • {courseService.getGradeDisplay(course)}
            </Text>
          </View>
        </View>
      </View>

      {/* 📑 NAVEGACIÓN POR PESTAÑAS */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'info' && styles.activeTab]}
          onPress={() => handleTabChange('info')}
        >
          <Text style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>
            ℹ️ Información
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'students' && styles.activeTab]}
          onPress={() => handleTabChange('students')}
        >
          <Text style={[styles.tabText, activeTab === 'students' && styles.activeTabText]}>
            👥 Estudiantes ({course.estudiantesCount ?? students.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'subjects' && styles.activeTab]}
          onPress={() => handleTabChange('subjects')}
        >
          <Text style={[styles.tabText, activeTab === 'subjects' && styles.activeTabText]}>
            📚 Asignaturas ({course.asignaturasCount ?? subjects.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* 📋 CONTENIDO DE PESTAÑAS */}
      <View style={styles.contentContainer}>
        {/* ℹ️ PESTAÑA DE INFORMACIÓN */}
        {activeTab === 'info' && (
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>📊 Información General</Text>
              
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Nivel:</Text>
                  <Text style={styles.infoValue}>
                    {courseService.getNivelLabel(course.nivel)}
                  </Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Grado y Grupo:</Text>
                  <Text style={styles.infoValue}>
                    {courseService.getGradeDisplay(course)}
                  </Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Año Académico:</Text>
                  <Text style={styles.infoValue}>
                    {course.año_academico || 'No especificado'}
                  </Text>
                </View>
                
                {course.jornada && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Jornada:</Text>
                    <Text style={styles.infoValue}>
                      {courseService.getJornadaLabel(course.jornada)}
                    </Text>
                  </View>
                )}
                
                {course.capacidad && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Capacidad:</Text>
                    <Text style={styles.infoValue}>
                      {course.capacidad} estudiantes
                    </Text>
                  </View>
                )}
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Estado:</Text>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: course.estado === 'ACTIVO' ? colors.success : colors.error }
                  ]}>
                    <Text style={styles.statusText}>{course.estado}</Text>
                  </View>
                </View>
              </View>

              {/* 👩‍🏫 DIRECTOR DE GRUPO */}
              <Text style={styles.sectionTitle}>👩‍🏫 Director de Grupo</Text>
              <View style={styles.directorCard}>
                <View style={styles.directorAvatar}>
                  <Text style={styles.directorInitials}>
                    {course.director_grupo?.nombre?.charAt(0) || '?'}
                    {course.director_grupo?.apellidos?.charAt(0) || '?'}
                  </Text>
                </View>
                <View style={styles.directorInfo}>
                  <Text style={styles.directorName}>
                    {courseService.getDirectorName(course.director_grupo)}
                  </Text>
                  {course.director_grupo?.email && (
                    <Text style={styles.directorEmail}>
                      {course.director_grupo.email}
                    </Text>
                  )}
                </View>
              </View>

              {/* 📊 ESTADÍSTICAS RÁPIDAS ACTUALIZADAS */}
              <Text style={styles.sectionTitle}>📊 Estadísticas</Text>
              <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>
                    {course.estudiantesCount ?? students.length}
                  </Text>
                  <Text style={styles.statLabel}>Estudiantes</Text>
                </View>
                
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>
                    {course.asignaturasCount ?? subjects.length}
                  </Text>
                  <Text style={styles.statLabel}>Asignaturas</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        )}

        {/* 👥 PESTAÑA DE ESTUDIANTES */}
        {activeTab === 'students' && (
          <View style={styles.content}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>👥 Estudiantes del Curso</Text>
              <Text style={styles.sectionSubtitle}>
                {course.estudiantesCount ?? students.length} estudiante{(course.estudiantesCount ?? students.length) !== 1 ? 's' : ''} matriculado{(course.estudiantesCount ?? students.length) !== 1 ? 's' : ''}
              </Text>
            </View>
            
            {loadingStudents ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Cargando estudiantes...</Text>
              </View>
            ) : students.length > 0 ? (
              <FlatList
                data={students}
                renderItem={renderStudent}
                keyExtractor={(item) => item._id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
              />
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>👥</Text>
                <Text style={styles.emptyTitle}>No hay estudiantes</Text>
                <Text style={styles.emptySubtitle}>
                  Este curso aún no tiene estudiantes matriculados.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* 📚 PESTAÑA DE ASIGNATURAS */}
        {activeTab === 'subjects' && (
          <View style={styles.content}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📚 Asignaturas del Curso</Text>
              <Text style={styles.sectionSubtitle}>
                {course.asignaturasCount ?? subjects.length} asignatura{(course.asignaturasCount ?? subjects.length) !== 1 ? 's' : ''} disponible{(course.asignaturasCount ?? subjects.length) !== 1 ? 's' : ''}
              </Text>
            </View>
            
            {loadingSubjects ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Cargando asignaturas...</Text>
              </View>
            ) : subjects.length > 0 ? (
              <FlatList
                data={subjects}
                renderItem={renderSubject}
                keyExtractor={(item) => item._id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
              />
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>📚</Text>
                <Text style={styles.emptyTitle}>No hay asignaturas</Text>
                <Text style={styles.emptySubtitle}>
                  Este curso aún no tiene asignaturas asignadas.
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

// 🎨 ESTILOS (mantener los mismos del archivo original)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  
  // 📌 HEADER
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: spacing.md,
  },
  headerIcon: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    color: "white",
    fontWeight: "800",
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "white",
    opacity: 0.9,
    fontWeight: "500",
  },

  // 📑 PESTAÑAS
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
    fontWeight: '600',
    fontSize: 12,
    textAlign: 'center',
  },
  activeTabText: {
    color: colors.primary,
  },

  // 📋 CONTENIDO
  contentContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },

  // ℹ️ INFORMACIÓN GENERAL
  infoSection: {
    paddingVertical: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  sectionHeader: {
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
    marginBottom: spacing.md,
  },
  sectionSubtitle: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
    marginTop: spacing.xs,
  },

  // 📊 TARJETA DE INFORMACIÓN
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  infoLabel: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
    fontWeight: '600',
  },
  infoValue: {
    ...typography.body2,
    color: colors.surface.onSurface,
    fontWeight: '500',
  },

  // 👩‍🏫 DIRECTOR
  directorCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  directorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  directorInitials: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  directorInfo: {
    flex: 1,
  },
  directorName: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  directorEmail: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },

  // 📊 ESTADÍSTICAS
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },
  statCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  statNumber: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    textAlign: 'center',
  },

  // 👥 ESTUDIANTES
  listContainer: {
    paddingBottom: spacing.xl,
  },
  studentCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  studentAvatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  studentInitials: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  studentEmail: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    marginBottom: spacing.xs,
  },
  studentGender: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    fontSize: 11,
  },

  // 📚 ASIGNATURAS
  subjectCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  subjectTitleContainer: {
    flex: 1,
  },
  subjectName: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  subjectCode: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    fontWeight: '500',
  },
  creditsBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  creditsText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
    fontSize: 11,
  },
  subjectDetails: {
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
    paddingTop: spacing.sm,
  },
  teacherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  teacherIcon: {
    fontSize: 14,
    marginRight: spacing.sm,
  },
  teacherName: {
    ...typography.body2,
    color: colors.surface.onSurface,
    flex: 1,
  },
  hoursInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hoursIcon: {
    fontSize: 14,
    marginRight: spacing.sm,
  },
  hoursText: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },

  // 🔴 BADGES Y ESTADOS
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
    fontSize: 10,
  },

  // ⏳ LOADING
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  loadingText: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    marginTop: spacing.md,
  },

  // ❌ ERROR
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  errorTitle: {
    ...typography.h2,
    color: colors.surface.onSurface,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  errorSubtitle: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    textAlign: 'center',
  },

  // 🔍 ESTADO VACÍO
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: '700',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
});

export default CourseDetailScreen;