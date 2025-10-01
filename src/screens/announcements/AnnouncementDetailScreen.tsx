import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Share,
  //Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "react-native-linear-gradient"; // CAMBIADO: de expo-linear-gradient
import { useNavigation, useRoute } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { ROLE_COLORS } from "../../types/entities/user";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";
import { announcementService, Announcement } from "../../services/announcements/announcementService";
import RNFS from 'react-native-fs'; // CAMBIADO: de expo-file-system
import RNShare from 'react-native-share'; // CAMBIADO: de expo-sharing

const AnnouncementDetailScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = route.params as { id: string };

  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  // Función loadAnnouncement con useCallback para evitar dependencia
  const loadAnnouncement = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await announcementService.getAnnouncementDetail(id);
      if (data) {
        setAnnouncement(data);
      } else {
        Alert.alert('Error', 'No se pudo cargar el anuncio');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error cargando anuncio:', error);
      Alert.alert('Error', 'No se pudo cargar el anuncio');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [id, navigation]);

  useEffect(() => {
    loadAnnouncement();
  }, [loadAnnouncement]);

  // MOVER VALIDACIÓN DESPUÉS DE TODOS LOS HOOKS
  if (!user) return null;

  const primaryColor = ROLE_COLORS[user.tipo];

  const canEditAnnouncement = () => {
    if (!announcement || !user) return false;
    
    // Admin, Rector, Coordinador y Docente siempre pueden editar
    if (["ADMIN", "RECTOR", "COORDINADOR", "DOCENTE"].includes(user.tipo as string)) return true;
    
    // El creador puede editar su propio anuncio
    const creadorId = typeof announcement.creador === 'object' 
      ? announcement.creador._id 
      : announcement.creador;
    
    return creadorId === user._id;
  };

  const handlePublish = async () => {
    Alert.alert(
      "Publicar Anuncio",
      "¿Estás seguro de que deseas publicar este anuncio?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Publicar",
          onPress: async () => {
            try {
              const updated = await announcementService.publishAnnouncement(id);
              if (updated) {
                setAnnouncement(updated);
                Alert.alert("✅ Éxito", "Anuncio publicado correctamente");
              }
            } catch (error) {
              Alert.alert("Error", "No se pudo publicar el anuncio");
            }
          }
        }
      ]
    );
  };

  const handleDelete = async () => {
    Alert.alert(
      "Eliminar Anuncio",
      "¿Estás seguro de que deseas eliminar este anuncio? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const deleted = await announcementService.deleteAnnouncement(id);
              if (deleted) {
                Alert.alert("✅ Éxito", "Anuncio eliminado correctamente");
                navigation.goBack();
              }
            } catch (error) {
              Alert.alert("Error", "No se pudo eliminar el anuncio");
            }
          }
        }
      ]
    );
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: announcement?.titulo,
        message: `${announcement?.titulo}\n\n${announcement?.contenido}\n\nEnviado desde EducaNexo360`,
      });
    } catch (error) {
      console.error('Error compartiendo:', error);
    }
  };

  // CAMBIADO: Nueva función para descargar archivos con react-native-fs
  const handleDownloadAttachment = async (archivo: any) => {
    try {
      setDownloadingFile(archivo.fileId);
      
      // Descargar archivo con react-native-fs
      const downloadPath = `${RNFS.DocumentDirectoryPath}/${archivo.nombre}`;
      
      const fileUri = await announcementService.downloadAttachment(
        id,
        archivo.fileId,
        archivo.nombre
      );
      
      if (fileUri) {
        // Compartir archivo con react-native-share
        const shareOptions = {
          title: 'Compartir archivo',
          url: `file://${downloadPath}`,
          type: archivo.tipo,
          filename: archivo.nombre,
        };

        try {
          await RNShare.open(shareOptions);
        } catch (shareError) {
          // Si no se puede compartir, mostrar la ubicación
          Alert.alert("✅ Descargado", `Archivo guardado en: ${downloadPath}`);
        }
      } else {
        Alert.alert("Error", "No se pudo descargar el archivo");
      }
    } catch (error) {
      console.error('Error descargando archivo:', error);
      Alert.alert("Error", "No se pudo descargar el archivo");
    } finally {
      setDownloadingFile(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCreatorName = (): string => {
    if (!announcement) return 'Desconocido';
    
    if (typeof announcement.creador === 'object' && announcement.creador) {
      return `${announcement.creador.nombre} ${announcement.creador.apellidos}`;
    }
    return 'Desconocido';
  };

  const getAudienceText = (): string => {
    if (!announcement) return '';
    
    const audiences = [];
    if (announcement.paraEstudiantes) audiences.push("Estudiantes");
    if (announcement.paraDocentes) audiences.push("Docentes");
    if (announcement.paraPadres) audiences.push("Padres");
    return audiences.join(" • ") || "General";
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (tipo: string): string => {
    if (tipo.includes('image')) return '🖼️';
    if (tipo.includes('pdf')) return '📄';
    if (tipo.includes('word')) return '📝';
    if (tipo.includes('excel') || tipo.includes('spreadsheet')) return '📊';
    if (tipo.includes('video')) return '🎥';
    if (tipo.includes('audio')) return '🎵';
    return '📎';
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          <Text style={styles.loadingText}>Cargando anuncio...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!announcement) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>😕</Text>
          <Text style={styles.errorText}>No se pudo cargar el anuncio</Text>
          <TouchableOpacity 
            style={styles.errorButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.errorButtonText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[primaryColor, colors.secondary]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Volver</Text>
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.headerActionButton}
              onPress={handleShare}
            >
              <Text style={styles.headerActionIcon}>📤</Text>
            </TouchableOpacity>
            
            {canEditAnnouncement() && (
              <>
                <TouchableOpacity 
                  style={styles.headerActionButton}
                  onPress={() => navigation.navigate('CreateAnnouncement' as any, { id, announcement })}
                >
                  <Text style={styles.headerActionIcon}>✏️</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.headerActionButton}
                  onPress={handleDelete}
                >
                  <Text style={styles.headerActionIcon}>🗑️</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {announcement.destacado && (
          <View style={styles.featuredBadgeHeader}>
            <Text style={styles.featuredIcon}>⭐</Text>
            <Text style={styles.featuredTextHeader}>ANUNCIO DESTACADO</Text>
          </View>
        )}
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Title and Meta */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{announcement.titulo}</Text>
          
          <View style={styles.metaInfo}>
            <View style={styles.metaRow}>
              <Text style={styles.metaIcon}>👤</Text>
              <Text style={styles.metaText}>Por {getCreatorName()}</Text>
            </View>
            
            <View style={styles.metaRow}>
              <Text style={styles.metaIcon}>📅</Text>
              <Text style={styles.metaText}>
                {formatDate(announcement.fechaPublicacion || announcement.createdAt)}
              </Text>
            </View>
            
            <View style={styles.metaRow}>
              <Text style={styles.metaIcon}>👥</Text>
              <Text style={styles.metaText}>Para: {getAudienceText()}</Text>
            </View>
          </View>

          {!announcement.estaPublicado && (
            <View style={styles.draftWarning}>
              <Text style={styles.draftWarningIcon}>⚠️</Text>
              <View style={styles.draftWarningContent}>
                <Text style={styles.draftWarningTitle}>Anuncio en Borrador</Text>
                <Text style={styles.draftWarningText}>
                  Este anuncio aún no ha sido publicado
                </Text>
              </View>
              {canEditAnnouncement() && (
                <TouchableOpacity 
                  style={styles.publishButton}
                  onPress={handlePublish}
                >
                  <Text style={styles.publishButtonText}>Publicar</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.contentSection}>
          <Text style={styles.contentText}>{announcement.contenido}</Text>
        </View>

        {/* Attachments */}
        {announcement.archivosAdjuntos.length > 0 && (
          <View style={styles.attachmentsSection}>
            <Text style={styles.attachmentsTitle}>📎 Archivos Adjuntos</Text>
            
            {announcement.archivosAdjuntos.map((archivo) => (
              <TouchableOpacity
                key={archivo.fileId}
                style={styles.attachmentItem}
                onPress={() => handleDownloadAttachment(archivo)}
                disabled={downloadingFile === archivo.fileId}
              >
                <Text style={styles.attachmentIcon}>
                  {getFileIcon(archivo.tipo)}
                </Text>
                <View style={styles.attachmentInfo}>
                  <Text style={styles.attachmentName} numberOfLines={1}>
                    {archivo.nombre}
                  </Text>
                  <Text style={styles.attachmentSize}>
                    {formatFileSize(archivo.tamaño)}
                  </Text>
                </View>
                {downloadingFile === archivo.fileId ? (
                  <ActivityIndicator size="small" color={primaryColor} />
                ) : (
                  <Text style={styles.downloadIcon}>⬇️</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>👁️</Text>
            <Text style={styles.statNumber}>{announcement.lecturas.length}</Text>
            <Text style={styles.statLabel}>Lecturas</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>📎</Text>
            <Text style={styles.statNumber}>{announcement.archivosAdjuntos.length}</Text>
            <Text style={styles.statLabel}>Adjuntos</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>
              {announcement.estaPublicado ? '✅' : '📝'}
            </Text>
            <Text style={styles.statNumber}>
              {announcement.estaPublicado ? 'Publicado' : 'Borrador'}
            </Text>
            <Text style={styles.statLabel}>Estado</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Los estilos se mantienen iguales...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body1,
    color: colors.surface.onSurfaceVariant,
    marginTop: spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  errorText: {
    ...typography.h3,
    color: colors.surface.onSurface,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  errorButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  errorButtonText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: '600',
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: spacing.sm,
  },
  backButtonText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActionIcon: {
    fontSize: 18,
  },
  featuredBadgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    alignSelf: 'center',
  },
  featuredIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  featuredTextHeader: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  titleSection: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface.secondary,
  },
  title: {
    ...typography.h1,
    color: colors.surface.onSurface,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  metaInfo: {
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    fontSize: 14,
    marginRight: spacing.sm,
  },
  metaText: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
  },
  draftWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '20',
    padding: spacing.md,
    borderRadius: 12,
    marginTop: spacing.md,
  },
  draftWarningIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  draftWarningContent: {
    flex: 1,
  },
  draftWarningTitle: {
    ...typography.body1,
    color: colors.warning,
    fontWeight: '700',
  },
  draftWarningText: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  publishButton: {
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    marginLeft: spacing.md,
  },
  publishButtonText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  contentSection: {
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  contentText: {
    ...typography.body1,
    color: colors.surface.onSurface,
    lineHeight: 24,
  },
  attachmentsSection: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    marginTop: spacing.sm,
  },
  attachmentsTitle: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.main,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  attachmentIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentName: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: '500',
    marginBottom: 2,
  },
  attachmentSize: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  downloadIcon: {
    fontSize: 20,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  statNumber: {
    ...typography.h3,
    color: colors.surface.onSurface,
    fontWeight: '700',
  },
  statLabel: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    marginTop: 2,
  },
});

export default AnnouncementDetailScreen;