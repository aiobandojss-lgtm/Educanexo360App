// src/screens/calendar/components/EventDetailModal.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Linking,
  //Alert,
} from 'react-native';
import {
  Modal,
  Portal,
  Card,
  Button,
  Chip,
  IconButton,
  Divider,
  //ActivityIndicator,
} from 'react-native-paper';
import { format, parseISO, isPast } from 'date-fns';
import { es } from 'date-fns/locale';
import { colors, spacing, typography } from '../../../constants/theme';
import calendarioService, { IEvento } from '../../../services/calendar/calendarioService';
//import { useAuth } from '../../../contexts/AuthContext';
//import { useNotifications } from '../../../components/notifications/NotificationSystem';

interface EventDetailModalProps {
  visible: boolean;
  event: IEvento;
  onDismiss: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  canEdit: boolean;
  onRefresh: () => void;
  userId?: string;
  showNotification: (notification: any) => void;  // Agregar esta función
}

const EventDetailModal: React.FC<EventDetailModalProps> = ({
  visible,
  event,
  onDismiss,
  onEdit,
  onDelete,
  canEdit,
  onRefresh,
  //userId,  // Recibir userId como prop
  showNotification, // Agregar showNotification como prop
}) => {
  //const { showNotification } = useNotifications();
  const [loading, setLoading] = useState(false);
  //const [confirmationStatus, setConfirmationStatus] = useState(false);

  const isPastEvent = isPast(parseISO(event.fechaFin));

  const getEventTypeColor = (type: string) => {
    const typeColors: Record<string, string> = {
      ACADEMICO: colors.primary,
      INSTITUCIONAL: colors.secondary,
      CULTURAL: colors.purple[500],
      DEPORTIVO: colors.success,
      OTRO: colors.gray[500],
    };
    return typeColors[type] || colors.gray[500];
  };

  const getEventTypeLabel = (type: string) => {
    const typeLabels: Record<string, string> = {
      ACADEMICO: 'Académico',
      INSTITUCIONAL: 'Institucional',
      CULTURAL: 'Cultural',
      DEPORTIVO: 'Deportivo',
      OTRO: 'Otro',
    };
    return typeLabels[type] || 'Otro';
  };

  const getEventStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      PENDIENTE: colors.warning,
      ACTIVO: colors.success,
      FINALIZADO: colors.gray[500],
      CANCELADO: colors.error,
    };
    return statusColors[status] || colors.gray[500];
  };

  /*const handleConfirmAttendance = async () => {
    try {
      setLoading(true);
      await calendarioService.confirmarAsistencia(event._id, !confirmationStatus);
      setConfirmationStatus(!confirmationStatus);
      showNotification({
        title: 'Éxito',
        message: confirmationStatus ? 'Asistencia cancelada' : 'Asistencia confirmada',
        type: 'success'
      });
      onRefresh();
    } catch (error) {
      showNotification({ title: 'Error', message: 'Error al confirmar asistencia', type: 'error' });
    } finally {
      setLoading(false);
    }
  };*/

  const handleChangeStatus = async (newStatus: string) => {
    try {
      setLoading(true);
      await calendarioService.cambiarEstadoEvento(event._id, newStatus as any);
      showNotification({ title: 'Éxito', message: 'Estado actualizado exitosamente', type: 'success' });
      onRefresh();
      onDismiss();
    } catch (error) {
      showNotification({ title: 'Error', message: 'Error al cambiar el estado', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAttachment = async () => {
    if (!event.archivoAdjunto) return;
    
    const url = calendarioService.getAdjuntoUrl(event._id);
    try {
      await Linking.openURL(url);
    } catch (error) {
      showNotification({ title: 'Error', message: 'Error al descargar el archivo', type: 'error' });
    }
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modal}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.title}>{event.titulo}</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={onDismiss}
                style={styles.closeButton}
              />
            </View>
            
            <View style={styles.chips}>
              <Chip
                mode="flat"
                style={{
                  backgroundColor: getEventTypeColor(event.tipo),
                }}
                textStyle={{ color: colors.white, fontSize: 12 }}
              >
                {getEventTypeLabel(event.tipo)}
              </Chip>
              {canEdit && (
                <Chip
                  mode="flat"
                  style={{
                    backgroundColor: getEventStatusColor(event.estado),
                  }}
                  textStyle={{ color: colors.white, fontSize: 12 }}
                >
                  {event.estado}
                </Chip>
              )}
              {isPastEvent && (
                <Chip
                  mode="outlined"
                  icon="history"
                  style={styles.pastChip}
                  textStyle={{ fontSize: 12 }}
                >
                  Evento pasado
                </Chip>
              )}
            </View>
          </View>

          <Divider />

          {/* Content */}
          <View style={styles.content}>
            {/* Fecha y hora */}
            <View style={styles.section}>
              <View style={styles.infoRow}>
                <Text style={styles.icon}>📅</Text>
                <View style={styles.infoContent}>
                  <Text style={styles.infoTitle}>Fecha</Text>
                  <Text style={styles.infoText}>
                    {format(parseISO(event.fechaInicio), 'EEEE, d \'de\' MMMM \'de\' yyyy', { locale: es })}
                  </Text>
                </View>
              </View>

              {!event.todoElDia && (
                <View style={[styles.infoRow, { marginTop: spacing.md }]}>
                  <Text style={styles.icon}>🕐</Text>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoTitle}>Horario</Text>
                    <Text style={styles.infoText}>
                      {format(parseISO(event.fechaInicio), 'HH:mm')} - {format(parseISO(event.fechaFin), 'HH:mm')}
                    </Text>
                  </View>
                </View>
              )}

              {event.lugar && (
                <View style={[styles.infoRow, { marginTop: spacing.md }]}>
                  <Text style={styles.icon}>📍</Text>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoTitle}>Lugar</Text>
                    <Text style={styles.infoText}>{event.lugar}</Text>
                  </View>
                </View>
              )}
            </View>

            <Divider style={styles.divider} />

            {/* Descripción */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Descripción</Text>
              <Text style={styles.description}>{event.descripcion}</Text>
            </View>

            {/* Archivo adjunto */}
            {event.archivoAdjunto && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Archivo adjunto</Text>
                  <Card style={styles.attachmentCard}>
                    <Card.Content style={styles.attachmentContent}>
                      <View style={styles.attachmentInfo}>
                        <Text style={styles.attachmentIcon}>📎</Text>
                        <View style={styles.attachmentText}>
                          <Text style={styles.attachmentName} numberOfLines={1}>
                            {event.archivoAdjunto.nombre}
                          </Text>
                          <Text style={styles.attachmentSize}>
                            {Math.round(event.archivoAdjunto.tamaño / 1024)} KB
                          </Text>
                        </View>
                      </View>
                      <IconButton
                        icon="download"
                        size={20}
                        onPress={handleDownloadAttachment}
                      />
                    </Card.Content>
                  </Card>
                </View>
              </>
            )}

            

            {/* Acciones administrativas */}
            {canEdit && !isPastEvent && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Acciones administrativas</Text>
                  
                  {event.estado === 'PENDIENTE' && (
                    <View style={styles.adminActions}>
                      <Button
                        mode="contained"
                        onPress={() => handleChangeStatus('ACTIVO')}
                        loading={loading}
                        disabled={loading}
                        style={[styles.adminButton, { backgroundColor: colors.success }]}
                      >
                        Aprobar
                      </Button>
                      <Button
                        mode="outlined"
                        onPress={() => handleChangeStatus('CANCELADO')}
                        loading={loading}
                        disabled={loading}
                        style={styles.adminButton}
                        textColor={colors.error}
                      >
                        Rechazar
                      </Button>
                    </View>
                  )}

                  <View style={styles.adminActions}>
                    {onEdit && (
                      <Button
                        mode="outlined"
                        onPress={onEdit}
                        icon="pencil"
                        style={styles.adminButton}
                      >
                        Editar
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        mode="outlined"
                        onPress={onDelete}
                        icon="delete"
                        style={styles.adminButton}
                        textColor={colors.error}
                      >
                        Cancelar evento
                      </Button>
                    )}
                  </View>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: colors.white,
    margin: spacing.md,
    borderRadius: 20,
    maxHeight: '90%',
  },
  header: {
    padding: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    ...typography.h3,
    flex: 1,
    marginRight: spacing.md,
  },
  closeButton: {
    margin: -spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  pastChip: {
    borderColor: colors.gray[400],
  },
  content: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  section: {
    paddingVertical: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: 20,
    marginRight: spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 12,
    color: colors.surface.onSurfaceVariant,
    marginBottom: 2,
  },
  infoText: {
    fontSize: 15,
    color: colors.surface.onSurface,
  },
  divider: {
    marginVertical: spacing.md,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.surface.onSurface,
  },
  attachmentCard: {
    elevation: 1,
    borderRadius: 12,
  },
  attachmentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  attachmentInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  attachmentText: {
    flex: 1,
  },
  attachmentName: {
    fontSize: 14,
    fontWeight: '500',
  },
  attachmentSize: {
    fontSize: 12,
    color: colors.surface.onSurfaceVariant,
    marginTop: 2,
  },
  actionButton: {
    borderRadius: 25,
  },
  adminActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  adminButton: {
    flex: 1,
    minWidth: 120,
  },
});

export default EventDetailModal;