// src/screens/announcements/AnnouncementsScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import LinearGradient from "react-native-linear-gradient"; // CAMBIADO: de expo-linear-gradient
import { useAuth } from "../../contexts/AuthContext";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

interface Announcement {
  id: string;
  titulo: string;
  contenido: string;
  tipo: "GENERAL" | "CURSO" | "DOCENTES" | "PADRES" | "ESTUDIANTES";
  destacado: boolean;
  creador: string;
  fecha: string;
  adjuntos: number;
  audiencia: string[];
}

// Datos mock de anuncios
const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "1",
    titulo: "Manual de Convivencia",
    contenido:
      "El Manual de Convivencia es una herramienta fundamental que orienta la vida escolar, promoviendo una cultura de respeto, responsabilidad y armonía entre todos los miembros de la comunidad educativa...",
    tipo: "GENERAL",
    destacado: true,
    creador: "Kelly Dayan Viafara Micolta",
    fecha: "hace 5 días",
    adjuntos: 1,
    audiencia: ["Estudiantes", "Docentes", "Padres"],
  },
  {
    id: "2",
    titulo: "Reunión de Padres - Segundo Período",
    contenido:
      "Convocamos a todos los padres de familia a la reunión informativa del segundo período académico. Se tratarán temas importantes sobre el rendimiento académico...",
    tipo: "PADRES",
    destacado: false,
    creador: "María González Directora",
    fecha: "hace 2 días",
    adjuntos: 0,
    audiencia: ["Padres"],
  },
  {
    id: "3",
    titulo: "Semana Cultural - Actividades Especiales",
    contenido:
      "Durante la próxima semana celebraremos nuestra tradicional Semana Cultural con actividades especiales para todos los grados...",
    tipo: "ESTUDIANTES",
    destacado: true,
    creador: "Coordinación Académica",
    fecha: "hace 1 día",
    adjuntos: 2,
    audiencia: ["Estudiantes", "Docentes"],
  },
  {
    id: "4",
    titulo: "Capacitación Docente - Nuevas Metodologías",
    contenido:
      "Se programó capacitación sobre nuevas metodologías de enseñanza para el cuerpo docente. La asistencia es obligatoria...",
    tipo: "DOCENTES",
    destacado: false,
    creador: "Rectoría",
    fecha: "hace 3 días",
    adjuntos: 1,
    audiencia: ["Docentes"],
  },
];

const FILTERS = [
  "Todos",
  "Destacados",
  "General",
  "Padres",
  "Estudiantes",
  "Docentes",
];

const AnnouncementsScreen: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Todos");

  const filteredAnnouncements = MOCK_ANNOUNCEMENTS.filter((announcement) => {
    const matchesSearch =
      announcement.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      announcement.contenido.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesFilter = true;
    if (activeFilter === "Destacados") {
      matchesFilter = announcement.destacado;
    } else if (activeFilter !== "Todos") {
      matchesFilter =
        announcement.tipo.toLowerCase() === activeFilter.toLowerCase() ||
        announcement.audiencia.some(
          (aud) => aud.toLowerCase() === activeFilter.toLowerCase()
        );
    }

    return matchesSearch && matchesFilter;
  });

  const getTypeColor = (tipo: string) => {
    switch (tipo) {
      case "GENERAL":
        return colors.primary;
      case "PADRES":
        return colors.warning;
      case "ESTUDIANTES":
        return colors.success;
      case "DOCENTES":
        return colors.secondary;
      default:
        return colors.surface.onSurfaceVariant;
    }
  };

  const getTypeIcon = (tipo: string) => {
    switch (tipo) {
      case "GENERAL":
        return "📢";
      case "PADRES":
        return "👨‍👩‍👧‍👦";
      case "ESTUDIANTES":
        return "🎓";
      case "DOCENTES":
        return "👩‍🏫";
      default:
        return "📝";
    }
  };

  const canCreateAnnouncements =
    user?.tipo === "ADMIN" ||
    user?.tipo === "RECTOR" ||
    user?.tipo === "COORDINADOR" ||
    user?.tipo === "DOCENTE";

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[colors.success, colors.primary]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>📢 Tablero de Anuncios</Text>
          <Text style={styles.headerSubtitle}>
            {filteredAnnouncements.length} anuncios disponibles
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search and Filters */}
        <View style={styles.searchSection}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar anuncios..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={colors.surface.onSurfaceVariant}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersContainer}
          >
            {FILTERS.map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  activeFilter === filter && styles.filterChipActive,
                ]}
                onPress={() => setActiveFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === filter && styles.filterTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText}>
            Estás viendo todos los anuncios, incluyendo borradores y publicados.
          </Text>
        </View>

        {/* Announcements List */}
        <View style={styles.announcementsSection}>
          {filteredAnnouncements.map((announcement) => (
            <TouchableOpacity
              key={announcement.id}
              style={[
                styles.announcementCard,
                announcement.destacado && styles.featuredCard,
              ]}
            >
              {announcement.destacado && (
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredIcon}>⭐</Text>
                  <Text style={styles.featuredText}>Destacado</Text>
                </View>
              )}

              <View
                style={[
                  styles.announcementHeader,
                  announcement.destacado && { marginTop: 16 },
                ]}
              >
                <View style={styles.typeIndicator}>
                  <Text style={styles.typeIcon}>
                    {getTypeIcon(announcement.tipo)}
                  </Text>
                  <View
                    style={[
                      styles.typeBadge,
                      { backgroundColor: getTypeColor(announcement.tipo) },
                    ]}
                  >
                    <Text style={styles.typeText}>
                      {announcement.tipo === "GENERAL"
                        ? "General"
                        : announcement.tipo === "PADRES"
                        ? "Padres"
                        : announcement.tipo === "ESTUDIANTES"
                        ? "Estudiantes"
                        : "Docentes"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.dateText}>{announcement.fecha}</Text>
              </View>

              <Text style={styles.announcementTitle}>
                {announcement.titulo}
              </Text>
              <Text style={styles.announcementContent} numberOfLines={3}>
                {announcement.contenido}
              </Text>

              <View style={styles.announcementFooter}>
                <View style={styles.creatorInfo}>
                  <Text style={styles.creatorLabel}>Por: </Text>
                  <Text style={styles.creatorName}>{announcement.creador}</Text>
                </View>

                <View style={styles.audienceContainer}>
                  {announcement.audiencia.map((aud, index) => (
                    <View key={index} style={styles.audienceBadge}>
                      <Text style={styles.audienceText}>{aud}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {announcement.adjuntos > 0 && (
                <View style={styles.attachmentInfo}>
                  <Text style={styles.attachmentIcon}>📎</Text>
                  <Text style={styles.attachmentText}>
                    {announcement.adjuntos} adjunto
                    {announcement.adjuntos > 1 ? "s" : ""}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Empty State */}
        {filteredAnnouncements.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📢</Text>
            <Text style={styles.emptyTitle}>No se encontraron anuncios</Text>
            <Text style={styles.emptySubtitle}>
              Intenta ajustar los filtros de búsqueda
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button - Solo para usuarios autorizados */}
      {canCreateAnnouncements && (
        <TouchableOpacity style={styles.fab}>
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// Los estilos se mantienen iguales...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    alignItems: "center",
  },
  headerTitle: {
    ...typography.h2,
    color: colors.white,
    fontWeight: "800",
    marginBottom: 6,
  },
  headerSubtitle: {
    ...typography.body1,
    color: colors.white,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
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
    marginBottom: spacing.md,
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
  filtersContainer: {
    flexDirection: "row",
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
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  filterText: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    fontWeight: "600",
  },
  filterTextActive: {
    color: colors.white,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e0f2fe",
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.lg,
  },
  infoIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  infoText: {
    ...typography.caption,
    color: "#0277bd",
    flex: 1,
  },
  announcementsSection: {
    paddingBottom: 100,
  },
  announcementCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
    position: "relative",
  },
  featuredCard: {
    borderColor: colors.warning,
    borderWidth: 2,
  },
  featuredBadge: {
    position: "absolute",
    top: -1,
    left: -1,
    right: -1,
    backgroundColor: colors.warning,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  featuredText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: "700",
    fontSize: 11,
  },
  announcementHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  typeIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeIcon: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: "600",
    fontSize: 11,
  },
  dateText: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  announcementTitle: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  announcementContent: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  announcementFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
    paddingTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  creatorInfo: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  creatorLabel: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  creatorName: {
    ...typography.caption,
    color: colors.surface.onSurface,
    fontWeight: "600",
  },
  audienceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: spacing.xs,
  },
  audienceBadge: {
    backgroundColor: colors.surface.secondary,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  audienceText: {
    ...typography.caption,
    color: colors.surface.onSurface,
    fontSize: 10,
    fontWeight: "600",
  },
  attachmentInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface.secondary,
    padding: spacing.sm,
    borderRadius: 12,
  },
  attachmentIcon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  attachmentText: {
    ...typography.caption,
    color: colors.surface.onSurface,
    fontWeight: "600",
  },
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
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.success,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: colors.success,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabIcon: {
    fontSize: 24,
    color: colors.white,
    fontWeight: "600",
  },
});

export default AnnouncementsScreen;