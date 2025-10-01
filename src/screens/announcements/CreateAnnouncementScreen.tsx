import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TextInput,
  Button,
  Card,
  Switch,
  /*Portal,
  Modal,
  RadioButton,*/
} from "react-native-paper";
import LinearGradient from "react-native-linear-gradient"; // CAMBIADO: de expo-linear-gradient
//import DocumentPicker from "react-native-document-picker"; // CAMBIADO: de expo-document-picker
//import { launchImageLibrary, ImagePickerResponse } from "react-native-image-picker"; // CAMBIADO: de expo-image-picker
import { useNavigation, useRoute } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { ROLE_COLORS } from "../../types/entities/user";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";
import { 
  announcementService, 
  CreateAnnouncementInput,
  Announcement 
} from "../../services/announcements/announcementService";

interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  uri: string;
}

const CreateAnnouncementScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  
  // Check if we're editing
  const params = route.params as { id?: string; announcement?: Announcement } | undefined;
  const isEditing = !!params?.id;
  const existingAnnouncement = params?.announcement;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [paraEstudiantes, setParaEstudiantes] = useState(true);
  const [paraDocentes, setParaDocentes] = useState(false);
  const [paraPadres, setParaPadres] = useState(true);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoadingAnnouncement, setIsLoadingAnnouncement] = useState(false);

  // Función loadAnnouncement con useCallback
  const loadAnnouncement = React.useCallback(async (id: string) => {
    try {
      setIsLoadingAnnouncement(true);
      const announcement = await announcementService.getAnnouncementDetail(id);
      if (announcement) {
        setTitle(announcement.titulo);
        setContent(announcement.contenido);
        setParaEstudiantes(announcement.paraEstudiantes);
        setParaDocentes(announcement.paraDocentes);
        setParaPadres(announcement.paraPadres);
        setIsHighlighted(announcement.destacado);
      }
    } catch (error) {
      console.error('Error cargando anuncio:', error);
      Alert.alert('Error', 'No se pudo cargar el anuncio');
      navigation.goBack();
    } finally {
      setIsLoadingAnnouncement(false);
    }
  }, [navigation]);

  useEffect(() => {
    if (isEditing && params?.id && !existingAnnouncement) {
      // Load announcement data if editing and not passed through params
      loadAnnouncement(params.id);
    } else if (existingAnnouncement) {
      // Set form data from existing announcement
      setTitle(existingAnnouncement.titulo);
      setContent(existingAnnouncement.contenido);
      setParaEstudiantes(existingAnnouncement.paraEstudiantes);
      setParaDocentes(existingAnnouncement.paraDocentes);
      setParaPadres(existingAnnouncement.paraPadres);
      setIsHighlighted(existingAnnouncement.destacado);
    }
  }, [isEditing, params, existingAnnouncement, loadAnnouncement]);

  // MOVER VALIDACIÓN DESPUÉS DE TODOS LOS HOOKS
  if (!user) return null;

  const primaryColor = ROLE_COLORS[user.tipo];

  // Solo roles administrativos pueden crear anuncios
  const canCreateAnnouncements = [
    "ADMIN",
    "RECTOR",
    "COORDINADOR", 
    "DOCENTE",
  ].includes(user.tipo);

  if (!canCreateAnnouncements) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noAccessContainer}>
          <Text style={styles.noAccessIcon}>🚫</Text>
          <Text style={styles.noAccessTitle}>Acceso Restringido</Text>
          <Text style={styles.noAccessText}>
            No tienes permisos para crear anuncios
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

  // CAMBIADO: Nueva función para seleccionar documentos con react-native-document-picker
  const handleAddAttachment = async () => {
    
    // TEMPORALMENTE DESHABILITADO - Document Picker
    Alert.alert(
      'Función Temporal', 
      'La función de adjuntar archivos está temporalmente deshabilitada. Puedes continuar creando el anuncio sin adjuntos.',
      [{ text: 'OK' }]
    );
    /*
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
        allowMultiSelection: true,
      });

      if (result && result.length > 0) {
        const newAttachments: Attachment[] = result.map(
          (file, index) => ({
            id: `attachment_${Date.now()}_${index}`,
            name: file.name || 'unknown',
            type: file.type || "application/octet-stream",
            size: file.size || 0,
            uri: file.uri,
          })
        );

        setAttachments([...attachments, ...newAttachments]);
      }
    } catch (error) {
      if (DocumentPicker.isCancel(error)) {
        // Usuario canceló la selección
        console.log('User cancelled document picker');
      } else {
        Alert.alert("Error", "No se pudo seleccionar el archivo");
      }
    }*/
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    setAttachments(attachments.filter((a) => a.id !== attachmentId));
  };

  const handleSave = async (publish: boolean) => {
    if (!title.trim()) {
      Alert.alert("Error", "El título es obligatorio");
      return;
    }

    if (!content.trim()) {
      Alert.alert("Error", "El contenido del anuncio es obligatorio");
      return;
    }

    // Verificar que al menos una audiencia esté seleccionada
    if (!paraEstudiantes && !paraDocentes && !paraPadres) {
      Alert.alert("Error", "Debes seleccionar al menos una audiencia");
      return;
    }

    setIsPublishing(true);

    try {
      const announcementData: CreateAnnouncementInput = {
        titulo: title.trim(),
        contenido: content.trim(),
        paraEstudiantes,
        paraDocentes,
        paraPadres,
        destacado: isHighlighted,
        estaPublicado: publish,
      };

      let announcementId: string;

      if (isEditing && params?.id) {
        // Update existing announcement
        const updated = await announcementService.updateAnnouncement(params.id, announcementData);
        if (!updated) throw new Error('No se pudo actualizar el anuncio');
        announcementId = params.id;
      } else {
        // Create new announcement
        const created = await announcementService.createAnnouncement(announcementData);
        if (!created) throw new Error('No se pudo crear el anuncio');
        announcementId = created._id;
      }

      // Upload attachments if any
      if (attachments.length > 0) {
        const uploadSuccess = await announcementService.uploadAttachments(
          announcementId,
          attachments.map(a => ({
            uri: a.uri,
            name: a.name,
            type: a.type
          }))
        );

        if (!uploadSuccess) {
          Alert.alert("Advertencia", "El anuncio se guardó pero algunos archivos no se pudieron subir");
        }
      }

      Alert.alert(
        "✅ Éxito",
        publish 
          ? "Tu anuncio ha sido publicado exitosamente" 
          : "Tu anuncio se ha guardado como borrador",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error guardando anuncio:', error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "No se pudo guardar el anuncio. Intenta nuevamente."
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePublish = () => handleSave(true);
  const handleSaveDraft = () => handleSave(false);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (type: string): string => {
    if (type.includes("image")) return "🖼️";
    if (type.includes("pdf")) return "📄";
    if (type.includes("word")) return "📝";
    if (type.includes("excel") || type.includes("spreadsheet")) return "📊";
    if (type.includes("video")) return "🎥";
    if (type.includes("audio")) return "🎵";
    return "📎";
  };

  if (isLoadingAnnouncement) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          <Text style={styles.loadingText}>Cargando anuncio...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
            <Text style={styles.headerTitle}>
              {isEditing ? "Editar Anuncio" : "Nuevo Anuncio"}
            </Text>
            <TouchableOpacity
              style={styles.draftButton}
              onPress={handleSaveDraft}
              disabled={isPublishing}
            >
              <Text style={styles.draftButtonText}>💾 Borrador</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Title */}
          <Card style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.fieldLabel}>📝 Título del Anuncio</Text>
              <TextInput
                mode="outlined"
                placeholder="Escribe un título llamativo..."
                value={title}
                onChangeText={setTitle}
                style={styles.textInput}
                outlineColor={colors.surface.secondary}
                activeOutlineColor={primaryColor}
              />
            </View>
          </Card>

          {/* Audience */}
          <Card style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.fieldLabel}>🎯 Audiencia</Text>
              <Text style={styles.fieldHelper}>
                Selecciona a quién va dirigido el anuncio
              </Text>

              <View style={styles.audienceOptions}>
                <View style={styles.optionRow}>
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionTitle}>🎓 Estudiantes</Text>
                  </View>
                  <Switch
                    value={paraEstudiantes}
                    onValueChange={setParaEstudiantes}
                    color={primaryColor}
                  />
                </View>

                <View style={styles.optionRow}>
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionTitle}>👩‍🏫 Docentes</Text>
                  </View>
                  <Switch
                    value={paraDocentes}
                    onValueChange={setParaDocentes}
                    color={primaryColor}
                  />
                </View>

                <View style={styles.optionRow}>
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionTitle}>👨‍👩‍👧‍👦 Padres</Text>
                  </View>
                  <Switch
                    value={paraPadres}
                    onValueChange={setParaPadres}
                    color={primaryColor}
                  />
                </View>
              </View>
            </View>
          </Card>

          {/* Content */}
          <Card style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.fieldLabel}>💬 Contenido del Anuncio</Text>
              <TextInput
                mode="outlined"
                placeholder="Escribe el contenido de tu anuncio aquí..."
                value={content}
                onChangeText={setContent}
                multiline
                numberOfLines={10}
                style={[styles.textInput, styles.textArea]}
                outlineColor={colors.surface.secondary}
                activeOutlineColor={primaryColor}
              />
            </View>
          </Card>

          {/* Options */}
          <Card style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.fieldLabel}>⚙️ Opciones Adicionales</Text>

              {/* Highlighted */}
              <View style={styles.optionRow}>
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>⭐ Anuncio Destacado</Text>
                  <Text style={styles.optionDescription}>
                    Aparecerá en la parte superior de la lista
                  </Text>
                </View>
                <Switch
                  value={isHighlighted}
                  onValueChange={setIsHighlighted}
                  color={primaryColor}
                />
              </View>
            </View>
          </Card>

          {/* Attachments */}
          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>📎 Documentos Adjuntos</Text>
              <Button
                mode="contained"
                onPress={handleAddAttachment}
                style={[styles.addButton, { backgroundColor: colors.success }]}
                contentStyle={styles.addButtonContent}
                labelStyle={styles.addButtonLabel}
                disabled={isPublishing}
              >
                + Adjuntar
              </Button>
            </View>

            <View style={styles.attachmentsContainer}>
              {attachments.length === 0 ? (
                <Text style={styles.emptyText}>No hay documentos adjuntos</Text>
              ) : (
                <View style={styles.attachmentsList}>
                  {attachments.map((attachment) => (
                    <View key={attachment.id} style={styles.attachmentItem}>
                      <Text style={styles.attachmentIcon}>
                        {getFileIcon(attachment.type)}
                      </Text>
                      <View style={styles.attachmentInfo}>
                        <Text style={styles.attachmentName} numberOfLines={1}>
                          {attachment.name}
                        </Text>
                        <Text style={styles.attachmentSize}>
                          {formatFileSize(attachment.size)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleRemoveAttachment(attachment.id)}
                        disabled={isPublishing}
                      >
                        <Text style={styles.removeIcon}>✖</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Existing attachments info for editing mode */}
            {isEditing && existingAnnouncement && existingAnnouncement.archivosAdjuntos.length > 0 && (
              <View style={styles.existingAttachmentsInfo}>
                <Text style={styles.existingAttachmentsText}>
                  ℹ️ Este anuncio tiene {existingAnnouncement.archivosAdjuntos.length} archivo(s) adjunto(s) existente(s)
                </Text>
              </View>
            )}
          </Card>

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Publish Button */}
        <View style={styles.publishContainer}>
          <Button
            mode="contained"
            onPress={handlePublish}
            loading={isPublishing}
            disabled={isPublishing}
            style={[styles.publishButton, { backgroundColor: primaryColor }]}
            contentStyle={styles.publishButtonContent}
            labelStyle={styles.publishButtonLabel}
          >
            {isPublishing 
              ? "Guardando..." 
              : isEditing 
                ? "📢 Actualizar Anuncio" 
                : "📢 Publicar Anuncio"
            }
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// Los estilos se mantienen iguales...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  keyboardContainer: {
    flex: 1,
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
  draftButton: {
    padding: spacing.sm,
  },
  draftButtonText: {
    ...typography.body2,
    color: colors.white,
    fontWeight: "600",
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  fieldHelper: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  textInput: {
    backgroundColor: colors.white,
  },
  textArea: {
    height: 160,
    textAlignVertical: "top",
  },
  audienceOptions: {
    gap: spacing.sm,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  optionInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  optionTitle: {
    ...typography.body1,
    color: colors.surface.onSurface,
    fontWeight: "600",
    marginBottom: 2,
  },
  optionDescription: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  addButton: {
    borderRadius: 8,
  },
  addButtonContent: {
    height: 36,
  },
  addButtonLabel: {
    ...typography.body2,
    fontWeight: "600",
  },
  attachmentsContainer: {
    padding: spacing.lg,
  },
  emptyText: {
    ...typography.body2,
    color: colors.surface.onSurfaceVariant,
    textAlign: "center",
    fontStyle: "italic",
  },
  attachmentsList: {
    gap: spacing.md,
  },
  attachmentItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface.main,
    borderRadius: 12,
    padding: spacing.md,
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
    fontWeight: "500",
    marginBottom: 2,
  },
  attachmentSize: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  removeIcon: {
    fontSize: 16,
  },
  existingAttachmentsInfo: {
    backgroundColor: colors.surface.secondary,
    padding: spacing.md,
    borderRadius: 8,
    marginTop: spacing.sm,
  },
  existingAttachmentsText: {
    ...typography.caption,
    color: colors.surface.onSurfaceVariant,
  },
  publishContainer: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.surface.secondary,
  },
  publishButton: {
    borderRadius: 12,
  },
  publishButtonContent: {
    height: 48,
  },
  publishButtonLabel: {
    ...typography.body1,
    fontWeight: "700",
  },
  bottomSpacing: {
    height: spacing.xl,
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

export default CreateAnnouncementScreen;