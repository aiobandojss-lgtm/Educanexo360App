import React, { useState, useEffect,useCallback } from "react";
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
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { announcementService, Announcement } from "../../services/announcements/announcementService";

const FILTERS = [
  { key: "Todos", value: null },
  { key: "Destacados", value: "destacados" },
  { key: "General", value: "GENERAL" },
  { key: "Padres", value: "PADRE" },
  { key: "Estudiantes", value: "ESTUDIANTE" },
  { key: "Docentes", value: "DOCENTE" },
];

const AnnouncementsListScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const canCreateAnnouncements =
    ["RECTOR", "ADMIN", "ADMINISTRATIVO", "DOCENTE","COORDINADOR"].includes(user?.tipo as string);

  // LOGS DE DEBUG
  console.log("🔍 ANUNCIOS - Usuario actual:", {
    existe: !!user,
    nombre: user?.nombre,
    tipo: user?.tipo,
    tipoExacto: typeof user?.tipo,
  });
  console.log("🔍 ANUNCIOS - ¿Puede crear?:", canCreateAnnouncements);

const loadAnnouncements = useCallback(async (refresh = false) => {
  try {
    if (refresh) {
      setIsRefreshing(true);
      setPage(1);
    } else {
      setIsLoading(true);
    }

    const params: any = {
      pagina: refresh ? 1 : page,
      limite: 10,
    };

    // Solo mostrar publicados para estudiantes y padres
    if (!canCreateAnnouncements) {
      params.soloPublicados = true;
    }

    // Aplicar filtros
    if (activeFilter === "Destacados") {
      params.soloDestacados = true;
    } else if (activeFilter !== "Todos") {
      const filter = FILTERS.find(f => f.key === activeFilter);
      if (filter?.value) {
        params.paraRol = filter.value;
      }
    }

    if (searchQuery.trim()) {
      params.busqueda = searchQuery.trim();
    }

    const result = await announcementService.getAnnouncements(params);
    
    if (refresh || page === 1) {
      setAnnouncements(result.anuncios);
    } else {
      setAnnouncements(prev => [...prev, ...result.anuncios]);
    }
    
    setTotalPages(result.meta.paginas);
  } catch (error) {
    console.error('Error cargando anuncios:', error);
    Alert.alert('Error', 'No se pudieron cargar los anuncios');
  } finally {
    setIsLoading(false);
    setIsRefreshing(false);
  }
}, [activeFilter, page, searchQuery, canCreateAnnouncements]);

    useEffect(() => {
      console.log("✅ Pantalla de anuncios cargada con datos del backend");
      loadAnnouncements();
    }, [loadAnnouncements]);

  

  const handleRefresh = () => {
    loadAnnouncements(true);
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    setPage(1);
    setAnnouncements([]);
  };

  const handleSearch = () => {
    setPage(1);
    setAnnouncements([]);
    loadAnnouncements();
  };

  const getTypeColor = (announcement: Announcement) => {
    if (announcement.paraEstudiantes && announcement.paraDocentes && announcement.paraPadres) {
      return colors.primary;
    } else if (announcement.paraPadres) {
      return colors.warning;
    } else if (announcement.paraEstudiantes) {
      return colors.success;
    } else if (announcement.paraDocentes) {
      return colors.secondary;
    }
    return colors.surface.onSurfaceVariant;
  };

  const getTypeIcon = (announcement: Announcement) => {
    if (announcement.paraEstudiantes && announcement.paraDocentes && announcement.paraPadres) {
      return "📢";
    } else if (announcement.paraPadres) {
      return "👨‍👩‍👧‍👦";
    } else if (announcement.paraEstudiantes) {
      return "🎓";
    } else if (announcement.paraDocentes) {
      return "👩‍🏫";
    }
    return "📝";
  };

  const getAudienceText = (announcement: Announcement) => {
    const audiences = [];
    if (announcement.paraEstudiantes) audiences.push("Estudiantes");
    if (announcement.paraDocentes) audiences.push("Docentes");
    if (announcement.paraPadres) audiences.push("Padres");
    return audiences.join(", ") || "General";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "hoy";
    if (diffDays === 1) return "ayer";
    if (diffDays < 7) return `hace ${diffDays} días`;
    if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} semanas`;
    return `hace ${Math.floor(diffDays / 30)} meses`;
  };

  const getCreatorName = (creador: any): string => {
    if (typeof creador === 'object' && creador) {
      return `${creador.nombre} ${creador.apellidos}`;
    }
    return 'Desconocido';
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Estandarizado */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📢 Tablero de Anuncios</Text>
        <Text style={styles.headerSubtitle}>
          {announcements.length} anuncios disponibles
        </Text>
      </View>

      {/* CONTENEDOR PRINCIPAL CON FLEX */}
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
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filtersContainer}
            >
              {FILTERS.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterChip,
                    activeFilter === filter.key && styles.filterChipActive,
                  ]}
                  onPress={() => handleFilterChange(filter.key)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      activeFilter === filter.key && styles.filterTextActive,
                    ]}
                  >
                    {filter.key}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Info Banner para admin/docentes */}
          {canCreateAnnouncements && (
            <View style={styles.infoBanner}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <Text style={styles.infoText}>
                Estás viendo todos los anuncios, incluyendo borradores y publicados.
              </Text>
            </View>
          )}

          {/* Loading State */}
          {isLoading && announcements.length === 0 && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Cargando anuncios...</Text>
            </View>
          )}

          {/* Announcements List */}
          <View style={styles.announcementsSection}>
            {announcements.map((announcement) => (
              <TouchableOpacity
                key={announcement._id}
                style={[
                  styles.announcementCard,
                  announcement.destacado && styles.featuredCard,
                ]}
                onPress={() => navigation.navigate('AnnouncementDetail' as any, { id: announcement._id })}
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
                      {getTypeIcon(announcement)}
                    </Text>
                    <View
                      style={[
                        styles.typeBadge,
                        { backgroundColor: getTypeColor(announcement) },
                      ]}
                    >
                      <Text style={styles.typeText}>
                        {getAudienceText(announcement)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.dateText}>
                    {formatDate(announcement.fechaPublicacion || announcement.createdAt)}
                  </Text>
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
                    <Text style={styles.creatorName}>
                      {getCreatorName(announcement.creador)}
                    </Text>
                  </View>

                  {!announcement.estaPublicado && (
                    <View style={styles.draftBadge}>
                      <Text style={styles.draftText}>Borrador</Text>
                    </View>
                  )}
                </View>

                {announcement.archivosAdjuntos.length > 0 && (
                  <View style={styles.attachmentInfo}>
                    <Text style={styles.attachmentIcon}>📎</Text>
                    <Text style={styles.attachmentText}>
                      {announcement.archivosAdjuntos.length} adjunto
                      {announcement.archivosAdjuntos.length > 1 ? "s" : ""}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Load More */}
          {!isLoading && page < totalPages && (
            <TouchableOpacity
              style={styles.loadMoreButton}
              onPress={() => {
                setPage(prev => prev + 1);
              }}
            >
              <Text style={styles.loadMoreText}>Cargar más anuncios</Text>
            </TouchableOpacity>
          )}

          {/* Empty State */}
          {!isLoading && announcements.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📢</Text>
              <Text style={styles.emptyTitle}>No se encontraron anuncios</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery 
                  ? "Intenta con otros términos de búsqueda"
                  : "No hay anuncios disponibles en este momento"}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* FLOATING ACTION BUTTON - FUERA DEL SCROLLVIEW */}
        {canCreateAnnouncements && (
          <TouchableOpacity 
            style={styles.fab}
            onPress={() => {
              console.log("🔴 FAB PRESIONADO - Navegando a CreateAnnouncement");
              navigation.navigate('CreateAnnouncement' as any);
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.fabIcon}>+</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  // HEADER ESTANDARIZADO
  header: {
    backgroundColor: "#10b981",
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
  loadingContainer: {
    alignItems: "center",
    paddingVertical: spacing.xl * 2,
  },
  loadingText: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    marginTop: spacing.md,
  },
  announcementsSection: {
    paddingBottom: 120,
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
    paddingTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  creatorInfo: {
    flexDirection: "row",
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
  draftBadge: {
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  draftText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: "600",
    fontSize: 10,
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
  loadMoreButton: {
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.surface.secondary,
  },
  loadMoreText: {
    ...typography.body1,
    color: colors.primary,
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
  // FAB - FLOATING ACTION BUTTON ESTILOS ACTUALIZADOS
  fab: {
    position: "absolute",
    bottom: 90, // Arriba de la barra de navegación
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#10b981", // Verde sólido
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.34,
    shadowRadius: 6.27,
    zIndex: 999,
  },
  fabIcon: {
    fontSize: 32,
    color: colors.white,
    fontWeight: "800",
    lineHeight: 32,
  },
});

export default AnnouncementsListScreen;