// src/screens/attendance/AttendanceScreen.tsx - CORREGIDO
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, Chip, FAB } from "react-native-paper";
import ScreenHeader from "../../components/common/ScreenHeader";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
//import { typography } from "../../constants/theme/typography";

interface AttendanceRecord {
  id: string;
  course: string;
  subject: string;
  date: string;
  time: string;
  totalStudents: number;
  presentStudents: number;
  absentStudents: number;
  status: "PENDIENTE" | "FINALIZADO";
}

const AttendanceScreen: React.FC = () => {
  const [filter, setFilter] = useState<"TODOS" | "PENDIENTE" | "FINALIZADO">(
    "TODOS"
  );

  const attendanceRecords: AttendanceRecord[] = [
    {
      id: "1",
      course: "9°A",
      subject: "Matemáticas",
      date: "Hoy",
      time: "08:00 - 09:30",
      totalStudents: 25,
      presentStudents: 23,
      absentStudents: 2,
      status: "PENDIENTE",
    },
    {
      id: "2",
      course: "8°B",
      subject: "Matemáticas",
      date: "Ayer",
      time: "10:00 - 11:30",
      totalStudents: 28,
      presentStudents: 26,
      absentStudents: 2,
      status: "FINALIZADO",
    },
    {
      id: "3",
      course: "9°B",
      subject: "Matemáticas",
      date: "Ayer",
      time: "14:00 - 15:30",
      totalStudents: 24,
      presentStudents: 24,
      absentStudents: 0,
      status: "FINALIZADO",
    },
  ];

  const filteredRecords = attendanceRecords.filter(
    (record) => filter === "TODOS" || record.status === filter
  );

  const pendingCount = attendanceRecords.filter(
    (r) => r.status === "PENDIENTE"
  ).length;

  const getAttendancePercentage = (present: number, total: number) => {
    return Math.round((present / total) * 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header con navegación */}
      <ScreenHeader
        title="Control de Asistencia"
        subtitle={`${pendingCount} registros pendientes`}
        showBack={true}
        backDestination="MainTabs"
        rightComponent={
          pendingCount > 0 ? (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>{pendingCount}</Text>
            </View>
          ) : null
        }
      />

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filters}>
            {["TODOS", "PENDIENTE", "FINALIZADO"].map((filterOption) => (
              <TouchableOpacity
                key={filterOption}
                onPress={() => setFilter(filterOption as any)}
                activeOpacity={0.7}
              >
                <Chip
                  selected={filter === filterOption}
                  onPress={() => setFilter(filterOption as any)}
                  style={[
                    styles.filterChip,
                    filter === filterOption && styles.filterChipSelected,
                  ]}
                  textStyle={[
                    styles.filterChipText,
                    filter === filterOption && styles.filterChipTextSelected,
                  ]}
                >
                  {filterOption}
                </Chip>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Attendance List */}
      <ScrollView
        style={styles.attendanceList}
        showsVerticalScrollIndicator={false}
      >
        {filteredRecords.map((record) => (
          <TouchableOpacity key={record.id} activeOpacity={0.7}>
            <Card style={styles.attendanceCard}>
              <View style={styles.cardContent}>
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.courseInfo}>
                    <Text style={styles.courseName}>{record.course}</Text>
                    <Text style={styles.subjectName}>{record.subject}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          record.status === "PENDIENTE"
                            ? colors.warning
                            : colors.success,
                      },
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {record.status === "PENDIENTE" ? "⏰" : "✅"}{" "}
                      {record.status}
                    </Text>
                  </View>
                </View>

                {/* Date and Time */}
                <View style={styles.timeInfo}>
                  <Text style={styles.dateText}>{record.date}</Text>
                  <Text style={styles.timeText}>{record.time}</Text>
                </View>

                {/* Stats */}
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {record.totalStudents}
                    </Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text
                      style={[styles.statNumber, { color: colors.success }]}
                    >
                      {record.presentStudents}
                    </Text>
                    <Text style={styles.statLabel}>Presentes</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: colors.error }]}>
                      {record.absentStudents}
                    </Text>
                    <Text style={styles.statLabel}>Ausentes</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text
                      style={[styles.statNumber, { color: colors.primary }]}
                    >
                      {getAttendancePercentage(
                        record.presentStudents,
                        record.totalStudents
                      )}
                      %
                    </Text>
                    <Text style={styles.statLabel}>Asistencia</Text>
                  </View>
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        {filteredRecords.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>📋</Text>
            <Text style={styles.emptyMessage}>
              No hay registros de asistencia para mostrar
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => console.log("Nueva asistencia")}
        color={colors.white}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  pendingBadge: {
    backgroundColor: colors.warning,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xs,
  },
  pendingText: {
    fontSize: 12,
    color: colors.white,
    fontWeight: "700",
  },
  filtersContainer: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  filters: {
    flexDirection: "row",
    gap: spacing.md,
  },
  filterChip: {
    backgroundColor: colors.white,
  },
  filterChipSelected: {
    backgroundColor: colors.warning,
  },
  filterChipText: {
    color: colors.surface.onSurface,
  },
  filterChipTextSelected: {
    color: colors.white,
  },
  attendanceList: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  attendanceCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    marginBottom: spacing.md,
    elevation: 2,
  },
  cardContent: {
    padding: spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.surface.onSurface,
    marginBottom: spacing.xs,
  },
  subjectName: {
    fontSize: 14,
    color: colors.surface.onSurfaceVariant,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: colors.white,
    fontWeight: "600",
  },
  timeInfo: {
    marginBottom: spacing.lg,
  },
  dateText: {
    fontSize: 16,
    color: colors.surface.onSurface,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  timeText: {
    fontSize: 14,
    color: colors.surface.onSurfaceVariant,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.surface.onSurface,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.surface.onSurfaceVariant,
    textTransform: "uppercase",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xl * 2,
  },
  emptyTitle: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyMessage: {
    fontSize: 16,
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    margin: spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: colors.warning,
  },
});

export default AttendanceScreen;
