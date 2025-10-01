// src/screens/attendance/CreateAttendanceScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TextInput,
  Button,
  Card,
  //Chip,
  Portal,
  Modal,
  List,
  RadioButton,
  Divider,
} from "react-native-paper";
//import { LinearGradient } from "expo-linear-gradient";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { ROLE_COLORS } from "../../types/entities/user";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

type AttendanceStatus =
  | "PRESENTE"
  | "AUSENTE"
  | "TARDANZA"
  | "JUSTIFICADO"
  | "PERMISO";
type SessionType = "CLASE" | "ACTIVIDAD" | "EVENTO" | "OTRO";

interface Student {
  id: string;
  name: string;
  grade: string;
  status: AttendanceStatus;
  justification?: string;
  observations?: string;
}

interface Course {
  id: string;
  name: string;
  students: Student[];
}

const CreateAttendanceScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [sessionType, setSessionType] = useState<SessionType>("CLASE");
  const [subject, setSubject] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [generalObservations, setGeneralObservations] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  const primaryColor = ROLE_COLORS[user.tipo];

  // Solo docentes y roles administrativos pueden crear asistencia
  const canCreateAttendance = [
    "RECTOR",
    "ADMIN",
    "ADMINISTRATIVO",
    "DOCENTE",
  ].includes(user.tipo);

  if (!canCreateAttendance) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noAccessContainer}>
          <Text style={styles.noAccessIcon}>🚫</Text>
          <Text style={styles.noAccessTitle}>Acceso Restringido</Text>
          <Text style={styles.noAccessText}>
            No tienes permisos para registrar asistencia
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.goBack()}
            style={styles.noAccessButton}
          >
            Volver
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  // Mock courses con estudiantes
  const mockCourses: Course[] = [
    {
      id: "1",
      name: "9°A - Noveno Grado A",
      students: [
        { id: "1", name: "Ana María García", grade: "9°A", status: "PRESENTE" },
        {
          id: "2",
          name: "Carlos Eduardo López",
          grade: "9°A",
          status: "PRESENTE",
        },
        {
          id: "3",
          name: "Diana Patricia Ruiz",
          grade: "9°A",
          status: "PRESENTE",
        },
        {
          id: "4",
          name: "Fernando José Martín",
          grade: "9°A",
          status: "PRESENTE",
        },
        {
          id: "5",
          name: "Gabriela Isabel Torres",
          grade: "9°A",
          status: "PRESENTE",
        },
      ],
    },
    {
      id: "2",
      name: "10°B - Décimo Grado B",
      students: [
        {
          id: "6",
          name: "Hugo Alejandro Silva",
          grade: "10°B",
          status: "PRESENTE",
        },
        {
          id: "7",
          name: "Isabel Cristina Vargas",
          grade: "10°B",
          status: "PRESENTE",
        },
        {
          id: "8",
          name: "Jorge Luis Mendoza",
          grade: "10°B",
          status: "PRESENTE",
        },
        {
          id: "9",
          name: "Karen Daniela Herrera",
          grade: "10°B",
          status: "PRESENTE",
        },
        {
          id: "10",
          name: "Luis Fernando Castro",
          grade: "10°B",
          status: "PRESENTE",
        },
      ],
    },
    {
      id: "3",
      name: "11°C - Undécimo Grado C",
      students: [
        {
          id: "11",
          name: "María Alejandra Gómez",
          grade: "11°C",
          status: "PRESENTE",
        },
        {
          id: "12",
          name: "Nicolás Andrés Pérez",
          grade: "11°C",
          status: "PRESENTE",
        },
        {
          id: "13",
          name: "Paola Andrea Jiménez",
          grade: "11°C",
          status: "PRESENTE",
        },
        {
          id: "14",
          name: "Ricardo Mauricio Sánchez",
          grade: "11°C",
          status: "PRESENTE",
        },
      ],
    },
  ];

  const sessionTypes = [
    {
      key: "CLASE",
      label: "📚 Clase Regular",
      description: "Clase normal de asignatura",
    },
    {
      key: "ACTIVIDAD",
      label: "🎯 Actividad Especial",
      description: "Actividad académica o cultural",
    },
    {
      key: "EVENTO",
      label: "🎪 Evento Institucional",
      description: "Evento del colegio",
    },
    { key: "OTRO", label: "📋 Otro", description: "Otro tipo de sesión" },
  ];

  const attendanceStatuses = [
    { key: "PRESENTE", label: "✅ Presente", color: colors.success },
    { key: "AUSENTE", label: "❌ Ausente", color: colors.error },
    { key: "TARDANZA", label: "⏰ Tardanza", color: colors.warning },
    { key: "JUSTIFICADO", label: "📝 Justificado", color: colors.primary },
    { key: "PERMISO", label: "🆔 Permiso", color: colors.secondary },
  ];

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setStudents(course.students.map((s) => ({ ...s })));
    setShowCourseModal(false);
  };

  const handleUpdateStudentStatus = (
    studentId: string,
    status: AttendanceStatus
  ) => {
    setStudents(
      students.map((student) =>
        student.id === studentId ? { ...student, status } : student
      )
    );
  };

  const handleUpdateStudentDetails = (
    studentId: string,
    justification: string,
    observations: string
  ) => {
    setStudents(
      students.map((student) =>
        student.id === studentId
          ? { ...student, justification, observations }
          : student
      )
    );
    setSelectedStudent(null);
    setShowStudentModal(false);
  };

  const handleQuickMarkAll = (status: AttendanceStatus) => {
    setStudents(students.map((student) => ({ ...student, status })));
  };

  /*const getStatusColor = (status: AttendanceStatus): string => {
    const statusObj = attendanceStatuses.find((s) => s.key === status);
    return statusObj?.color || colors.surface.onSurfaceVariant;
  };*/

  const getAttendanceStats = () => {
    const total = students.length;
    const present = students.filter((s) => s.status === "PRESENTE").length;
    const absent = students.filter((s) => s.status === "AUSENTE").length;
    const late = students.filter((s) => s.status === "TARDANZA").length;
    const justified = students.filter((s) => s.status === "JUSTIFICADO").length;
    const permission = students.filter((s) => s.status === "PERMISO").length;

    return { total, present, absent, late, justified, permission };
  };

  const handleSave = async () => {
    if (!selectedCourse) {
      Alert.alert("Error", "Debes seleccionar un curso");
      return;
    }

    if (!startTime.trim()) {
      Alert.alert("Error", "Debes especificar la hora de inicio");
      return;
    }

    if (!endTime.trim()) {
      Alert.alert("Error", "Debes especificar la hora de fin");
      return;
    }

    setIsSaving(true);

    try {
      // Simular guardado
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const stats = getAttendanceStats();

      Alert.alert(
        "✅ Asistencia Guardada",
        `Asistencia registrada exitosamente para ${selectedCourse.name}\n\n` +
          `📊 Resumen:\n` +
          `• Presentes: ${stats.present}\n` +
          `• Ausentes: ${stats.absent}\n` +
          `• Tardanzas: ${stats.late}\n` +
          `• Justificados: ${stats.justified}\n` +
          `• Permisos: ${stats.permission}`,
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "No se pudo guardar la asistencia. Intenta nuevamente."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const stats = getAttendanceStats();
  const selectedSessionType = sessionTypes.find((t) => t.key === sessionType);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <LinearGradient
          colors={[primaryColor, colors.secondary]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← Volver</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Registrar Asistencia</Text>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Course Selection */}
          <Card style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.fieldLabel}>📚 Seleccionar Curso</Text>
              <TouchableOpacity
                style={styles.selectorButton}
                onPress={() => setShowCourseModal(true)}
              >
                <Text style={styles.selectorValue}>
                  {selectedCourse?.name || "Seleccionar curso..."}
                </Text>
                <Text style={styles.selectorIcon}>→</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Session Details */}
          <Card style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.fieldLabel}>⚙️ Detalles de la Sesión</Text>

              {/* Session Type */}
              <TouchableOpacity
                style={styles.selectorButton}
                onPress={() => setShowSessionModal(true)}
              >
                <Text style={styles.selectorLabel}>Tipo:</Text>
                <Text style={styles.selectorValue}>
                  {selectedSessionType?.label || "Seleccionar tipo"}
                </Text>
                <Text style={styles.selectorIcon}>→</Text>
              </TouchableOpacity>

              {/* Subject */}
              <TextInput
                mode="outlined"
                label="Asignatura"
                placeholder="Ej: Matemáticas, Ciencias, etc."
                value={subject}
                onChangeText={setSubject}
                style={styles.textInput}
                outlineColor={colors.surface.secondary}
                activeOutlineColor={primaryColor}
              />

              {/* Time */}
              <View style={styles.timeRow}>
                <TextInput
                  mode="outlined"
                  label="Hora inicio"
                  placeholder="08:00"
                  value={startTime}
                  onChangeText={setStartTime}
                  style={[styles.textInput, styles.timeInput]}
                  outlineColor={colors.surface.secondary}
                  activeOutlineColor={primaryColor}
                />
                <TextInput
                  mode="outlined"
                  label="Hora fin"
                  placeholder="09:30"
                  value={endTime}
                  onChangeText={setEndTime}
                  style={[styles.textInput, styles.timeInput]}
                  outlineColor={colors.surface.secondary}
                  activeOutlineColor={primaryColor}
                />
              </View>
            </View>
          </Card>

          {/* Quick Actions */}
          {selectedCourse && (
            <Card style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.fieldLabel}>⚡ Acciones Rápidas</Text>
                <View style={styles.quickActionsRow}>
                  <Button
                    mode="contained"
                    onPress={() => handleQuickMarkAll("PRESENTE")}
                    style={[
                      styles.quickButton,
                      { backgroundColor: colors.success },
                    ]}
                    contentStyle={styles.quickButtonContent}
                    labelStyle={styles.quickButtonLabel}
                  >
                    ✅ Todos Presentes
                  </Button>
                  <Button
                    mode="contained"
                    onPress={() => handleQuickMarkAll("AUSENTE")}
                    style={[
                      styles.quickButton,
                      { backgroundColor: colors.error },
                    ]}
                    contentStyle={styles.quickButtonContent}
                    labelStyle={styles.quickButtonLabel}
                  >
                    ❌ Todos Ausentes
                  </Button>
                </View>
              </View>
            </Card>
          )}

          {/* Statistics */}
          {selectedCourse && stats.total > 0 && (
            <Card style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.fieldLabel}>📊 Resumen de Asistencia</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text
                      style={[styles.statNumber, { color: colors.success }]}
                    >
                      {stats.present}
                    </Text>
                    <Text style={styles.statLabel}>Presentes</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: colors.error }]}>
                      {stats.absent}
                    </Text>
                    <Text style={styles.statLabel}>Ausentes</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text
                      style={[styles.statNumber, { color: colors.warning }]}
                    >
                      {stats.late}
                    </Text>
                    <Text style={styles.statLabel}>Tardanzas</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: primaryColor }]}>
                      {stats.total}
                    </Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                </View>
              </View>
            </Card>
          )}

          {/* Students List */}
          {selectedCourse && (
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>👥 Lista de Estudiantes</Text>
              </View>

              <View style={styles.studentsList}>
                {students.map((student, index) => (
                  <View key={student.id}>
                    <TouchableOpacity
                      style={styles.studentItem}
                      onPress={() => {
                        setSelectedStudent(student);
                        setShowStudentModal(true);
                      }}
                    >
                      <View style={styles.studentInfo}>
                        <Text style={styles.studentName}>{student.name}</Text>
                        <Text style={styles.studentGrade}>{student.grade}</Text>
                        {(student.justification || student.observations) && (
                          <Text style={styles.studentNotes}>
                            📝 Con observaciones
                          </Text>
                        )}
                      </View>

                      <View style={styles.statusButtons}>
                        {attendanceStatuses.map((statusOption) => (
                          <TouchableOpacity
                            key={statusOption.key}
                            style={[
                              styles.statusButton,
                              {
                                backgroundColor:
                                  student.status === statusOption.key
                                    ? statusOption.color
                                    : colors.surface.secondary,
                              },
                            ]}
                            onPress={() =>
                              handleUpdateStudentStatus(
                                student.id,
                                statusOption.key as AttendanceStatus
                              )
                            }
                          >
                            <Text
                              style={[
                                styles.statusButtonText,
                                {
                                  color:
                                    student.status === statusOption.key
                                      ? colors.white
                                      : colors.surface.onSurfaceVariant,
                                },
                              ]}
                            >
                              {statusOption.key[0]}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </TouchableOpacity>
                    {index < students.length - 1 && <Divider />}
                  </View>
                ))}
              </View>
            </Card>
          )}

          {/* General Observations */}
          {selectedCourse && (
            <Card style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.fieldLabel}>
                  📝 Observaciones Generales
                </Text>
                <TextInput
                  mode="outlined"
                  placeholder="Observaciones sobre la sesión..."
                  value={generalObservations}
                  onChangeText={setGeneralObservations}
                  multiline
                  numberOfLines={4}
                  style={[styles.textInput, styles.textArea]}
                  outlineColor={colors.surface.secondary}
                  activeOutlineColor={primaryColor}
                />
              </View>
            </Card>
          )}

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Save Button */}
        {selectedCourse && (
          <View style={styles.saveContainer}>
            <Button
              mode="contained"
              onPress={handleSave}
              loading={isSaving}
              disabled={isSaving}
              style={[styles.saveButton, { backgroundColor: primaryColor }]}
              contentStyle={styles.saveButtonContent}
              labelStyle={styles.saveButtonLabel}
            >
              {isSaving ? "Guardando..." : "💾 Guardar Asistencia"}
            </Button>
          </View>
        )}

        {/* Course Modal */}
        <Portal>
          <Modal
            visible={showCourseModal}
            onDismiss={() => setShowCourseModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <Card style={styles.modalCard}>
              <Text style={styles.modalTitle}>Seleccionar Curso</Text>

              <ScrollView
                style={styles.modalList}
                showsVerticalScrollIndicator={false}
              >
                {mockCourses.map((course) => (
                  <List.Item
                    key={course.id}
                    title={course.name}
                    description={`${course.students.length} estudiantes`}
                    left={() => (
                      <View
                        style={[
                          styles.modalIcon,
                          { backgroundColor: primaryColor },
                        ]}
                      >
                        <Text style={styles.modalIconText}>📚</Text>
                      </View>
                    )}
                    onPress={() => handleSelectCourse(course)}
                    style={styles.modalListItem}
                  />
                ))}
              </ScrollView>

              <Button
                mode="outlined"
                onPress={() => setShowCourseModal(false)}
                style={styles.modalCloseButton}
              >
                Cerrar
              </Button>
            </Card>
          </Modal>
        </Portal>

        {/* Session Type Modal */}
        <Portal>
          <Modal
            visible={showSessionModal}
            onDismiss={() => setShowSessionModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <Card style={styles.modalCard}>
              <Text style={styles.modalTitle}>Tipo de Sesión</Text>

              <View style={styles.modalList}>
                {sessionTypes.map((typeOption) => (
                  <TouchableOpacity
                    key={typeOption.key}
                    style={styles.modalOption}
                    onPress={() => {
                      setSessionType(typeOption.key as SessionType);
                      setShowSessionModal(false);
                    }}
                  >
                    <RadioButton
                      value={typeOption.key}
                      status={
                        sessionType === typeOption.key ? "checked" : "unchecked"
                      }
                      color={primaryColor}
                    />
                    <View style={styles.modalOptionContent}>
                      <Text style={styles.modalOptionTitle}>
                        {typeOption.label}
                      </Text>
                      <Text style={styles.modalOptionDescription}>
                        {typeOption.description}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              <Button
                mode="outlined"
                onPress={() => setShowSessionModal(false)}
                style={styles.modalCloseButton}
              >
                Cerrar
              </Button>
            </Card>
          </Modal>
        </Portal>

        {/* Student Details Modal */}
        <Portal>
          <Modal
            visible={showStudentModal}
            onDismiss={() => setShowStudentModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            {selectedStudent && (
              <StudentDetailsModal
                student={selectedStudent}
                onSave={handleUpdateStudentDetails}
                onClose={() => setShowStudentModal(false)}
                primaryColor={primaryColor}
              />
            )}
          </Modal>
        </Portal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// Student Details Modal Component
const StudentDetailsModal: React.FC<{
  student: Student;
  onSave: (id: string, justification: string, observations: string) => void;
  onClose: () => void;
  primaryColor: string;
}> = ({ student, onSave, onClose, primaryColor }) => {
  const [justification, setJustification] = useState(
    student.justification || ""
  );
  const [observations, setObservations] = useState(student.observations || "");

  return (
    <Card style={styles.modalCard}>
      <Text style={styles.modalTitle}>👤 {student.name}</Text>

      <View style={styles.modalContent}>
        <TextInput
          mode="outlined"
          label="Justificación de ausencia"
          placeholder="Motivo de la ausencia..."
          value={justification}
          onChangeText={setJustification}
          multiline
          numberOfLines={3}
          style={styles.textInput}
          outlineColor={colors.surface.secondary}
          activeOutlineColor={primaryColor}
        />

        <TextInput
          mode="outlined"
          label="Observaciones adicionales"
          placeholder="Observaciones sobre el estudiante..."
          value={observations}
          onChangeText={setObservations}
          multiline
          numberOfLines={3}
          style={styles.textInput}
          outlineColor={colors.surface.secondary}
          activeOutlineColor={primaryColor}
        />
      </View>

      <View style={styles.modalActions}>
        <Button
          mode="outlined"
          onPress={onClose}
          style={[styles.modalActionButton, { flex: 1 }]}
        >
          Cancelar
        </Button>
        <Button
          mode="contained"
          onPress={() => onSave(student.id, justification, observations)}
          style={[
            styles.modalActionButton,
            { backgroundColor: primaryColor, flex: 1 },
          ]}
        >
          Guardar
        </Button>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    padding: spacing.sm,
  },
  backButtonText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: "600",
  },
  headerTitle: {
    ...typography.h3,
    color: colors.white,
    fontWeight: "700",
  },
  headerSpacer: {
    width: 60,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    marginBottom: spacing.lg,
    elevation: 2,
  },
  cardHeader: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  cardTitle: {
    ...typography.h4,
    color: colors.surface.onSurface,
    fontWeight: "600",
  },
  cardContent: {
    padding: spacing.lg,
  },
  fieldLabel: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  selectorButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface.main,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  selectorLabel: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
    fontWeight: "600",
    minWidth: 60,
  },
  selectorValue: {
    ...typography.body1,
    color: colors.surface.onSurface,
    flex: 1,
    fontWeight: "500",
  },
  selectorIcon: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
  },
  textInput: {
    backgroundColor: colors.white,
    marginBottom: spacing.md,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  timeRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  timeInput: {
    flex: 1,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  quickButton: {
    flex: 1,
    borderRadius: 8,
  },
  quickButtonContent: {
    height: 36,
  },
  quickButtonLabel: {
    ...typography.body2,
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    ...typography.h2,
    fontWeight: "900",
    marginBottom: 4,
  },
  statLabel: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    fontWeight: "600",
  },
  studentsList: {
    paddingHorizontal: spacing.lg,
  },
  studentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  studentInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  studentName: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: "600",
    marginBottom: 2,
  },
  studentGrade: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    marginBottom: 2,
  },
  studentNotes: {
    ...typography.caption,
    color: colors.primary,
    fontStyle: "italic",
  },
  statusButtons: {
    flexDirection: "row",
    gap: 4,
  },
  statusButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  statusButtonText: {
    ...typography.caption,
    fontWeight: "700",
  },
  saveContainer: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
  },
  saveButton: {
    borderRadius: 12,
  },
  saveButtonContent: {
    height: 48,
  },
  saveButtonLabel: {
    ...typography.body1,
    fontWeight: "700",
  },
  bottomSpacing: {
    height: spacing.xl,
  },
  modalContainer: {
    margin: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    maxHeight: "80%",
  },
  modalTitle: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: "700",
    textAlign: "center",
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  modalList: {
    maxHeight: 400,
  },
  modalListItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  modalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.sm,
  },
  modalIconText: {
    fontSize: 18,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  modalOptionContent: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  modalOptionTitle: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: "600",
    marginBottom: 2,
  },
  modalOptionDescription: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  modalCloseButton: {
    margin: spacing.lg,
    borderRadius: 8,
  },
  modalContent: {
    padding: spacing.lg,
  },
  modalActions: {
    flexDirection: "row",
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalActionButton: {
    borderRadius: 8,
  },
  noAccessContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  noAccessIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  noAccessTitle: {
    ...typography.h2,
    color: colors.surface.onSurface,
    fontWeight: "700",
    marginBottom: spacing.md,
    textAlign: "center",
  },
  noAccessText: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  noAccessButton: {
    borderRadius: 12,
  },
});

export default CreateAttendanceScreen;
