import React, { useState, useEffect, useCallback  } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { messageService, Message } from '../../services/messages/messageService';
import { ROLE_COLORS } from '../../types/entities/user';

const MessageDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);

  const messageId = (route.params as any)?.messageId;

  // CALCULAR LA ALTURA REAL DEL TAB BAR
  const tabBarHeight = Platform.OS === 'android' 
    ? Math.max(70 + insets.bottom, 80)
    : 85 + insets.bottom;

  // FUNCIÓN PARA LIMPIAR HTML Y MOSTRAR SOLO TEXTO
  const stripHtmlTags = (html: string): string => {
    if (!html) return '';
    
    // Reemplazar etiquetas HTML comunes con saltos de línea apropiados
    let text = html
      .replace(/<\/p>/gi, '\n\n')         // </p> -> doble salto de línea
      .replace(/<p[^>]*>/gi, '')          // <p> -> nada
      .replace(/<br\s*\/?>/gi, '\n')      // <br> -> salto de línea
      .replace(/<\/div>/gi, '\n')         // </div> -> salto de línea
      .replace(/<div[^>]*>/gi, '')        // <div> -> nada
      .replace(/<[^>]*>/g, '')            // Cualquier otra etiqueta -> nada
      .replace(/&nbsp;/gi, ' ')           // &nbsp; -> espacio
      .replace(/&amp;/gi, '&')            // &amp; -> &
      .replace(/&lt;/gi, '<')             // &lt; -> <
      .replace(/&gt;/gi, '>')             // &gt; -> >
      .replace(/&quot;/gi, '"')           // &quot; -> "
      .replace(/&#39;/gi, "'")            // &#39; -> '
      .replace(/\n\s*\n\s*\n/g, '\n\n')   // Múltiples saltos -> máximo 2
      .trim();                           // Quitar espacios al inicio/final
    
    return text;
  };

  const loadMessage = useCallback(async () => {
    try {
      setLoading(true);
      const messageData = await messageService.getMessageById(messageId);
      setMessage(messageData);
      
      console.log('Mensaje cargado completo:', JSON.stringify(messageData, null, 2));
      console.log('Destinatarios específicos:', {
        destinatarios: messageData.destinatarios,
        cantidad: messageData.destinatarios?.length || 0,
        tipo: Array.isArray(messageData.destinatarios) ? 'array' : typeof messageData.destinatarios,
        primerDestinatario: messageData.destinatarios?.[0]
      });
      
      if (messageData && user) {
        const isRead = messageData.lecturas?.some(l => l.usuarioId === user._id);
        
        if (!isRead) {
          console.log('Mensaje no leído, validando permisos para marcar como leído...');
          
          const isRecipient = messageData.destinatarios?.some(d => d._id === user._id);
          const isCC = messageData.destinatarios?.some(d => d._id === user._id);
          const canMarkAsRead = isRecipient || isCC;
          
          console.log('Validación permisos:', {
            userId: user._id,
            isRecipient,
            isCC,
            canMarkAsRead,
            destinatariosCount: messageData.destinatarios?.length || 0,
          });
          
          if (canMarkAsRead) {
            console.log('Usuario autorizado para marcar como leído');
            try {
              await messageService.markAsRead(messageId, true);
              console.log('Mensaje marcado como leído exitosamente');
              
              if (messageData.lecturas) {
                messageData.lecturas.push({
                  usuarioId: user._id,
                  fechaLectura: new Date(),
                });
              } else {
                messageData.lecturas = [{
                  usuarioId: user._id,
                  fechaLectura: new Date(),
                }];
              }
              
              setMessage({ ...messageData });
              
            } catch (markError: any) {
              console.warn('Error al marcar como leído:', markError);
              
              if (markError.response?.status === 403) {
                console.warn('Error 403 - Usuario no autorizado (backend validation)');
                console.warn('Esto puede ser un problema de sincronización entre frontend y backend');
              } else if (markError.response?.status === 401) {
                console.warn('Error 401 - Token de sesión inválido');
                Alert.alert('Sesión Expirada', 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
              } else {
                console.warn('Error desconocido marcando como leído:', markError.message);
              }
              
              console.log('Continuando sin marcar como leído para no afectar UX');
            }
          } else {
            console.log('Usuario no es destinatario directo, no intentar marcar como leído');
            console.log('Esto es normal si el usuario accedió al mensaje por otro medio');
          }
        } else {
          console.log('Mensaje ya estaba marcado como leído');
        }
      }
    } catch (error) {
      console.error('Error cargando mensaje:', error);
      Alert.alert('Error', 'No se pudo cargar el mensaje', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } finally {
      setLoading(false);
    }
  }, [messageId, user, navigation]);

  useEffect(() => {
    loadMessage();
  }, [loadMessage]);

  const handleDownloadAttachment = async (attachment: any) => {
    try {
      await messageService.downloadAttachment(
        messageId,
        attachment.fileId,
        attachment.nombre
      );
    } catch (error) {
      console.error('Error descargando adjunto:', error);
    }
  };

  const handleArchiveMessage = async () => {
    try {
      await messageService.archiveMessage(messageId);
      Alert.alert('Archivado', 'Mensaje movido a archivados', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'No se pudo archivar el mensaje');
    }
  };

  const handleDeleteMessage = async () => {
    Alert.alert(
      'Eliminar Mensaje',
      '¿Estás seguro de que quieres mover este mensaje a la papelera?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await messageService.deleteMessage(messageId);
              Alert.alert('Eliminado', 'Mensaje movido a papelera', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el mensaje');
            }
          }
        }
      ]
    );
  };

  const handleReply = () => {
    console.log('Respondiendo mensaje:', messageId);
    console.log('Mensaje original:', {
      remitente: message?.remitente?.nombre,
      asunto: message?.asunto,
      tipo: message?.tipo
    });

    (navigation as any).navigate('CreateMessage', {
      originalMessage: message,
      isReply: true,
    });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  /*const isMessageReadByUser = (msg: Message): boolean => {
    if (!msg.lecturas || !user) return false;
    return msg.lecturas.some(l => l.usuarioId === user._id);
  };*/

  const hasValidRecipients = (msg: Message): boolean => {
    if (!msg.destinatarios) {
      console.log('[DEBUG] No hay propiedad destinatarios');
      return false;
    }
    
    if (!Array.isArray(msg.destinatarios)) {
      console.log('[DEBUG] Destinatarios no es array:', typeof msg.destinatarios);
      return false;
    }
    
    if (msg.destinatarios.length === 0) {
      console.log('[DEBUG] Array de destinatarios está vacío');
      return false;
    }
    
    const validCount = msg.destinatarios.filter(dest => dest && dest._id && dest.nombre).length;
    console.log('[DEBUG] Destinatarios válidos:', validCount, 'de', msg.destinatarios.length);
    
    return validCount > 0;
  };

  const canReplyToMessage = (): boolean => {
    if (!message || !user) return false;
    
    if (message.tipo === 'BORRADOR') return false;
    
    if (user.tipo === 'ESTUDIANTE') {
      return message.destinatarios?.some(d => d._id === user._id) || false;
    }
    
    return message.remitente._id !== user._id;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Volver</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Cargando mensaje...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!message || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Volver</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Mensaje no encontrado</Text>
          <Text style={styles.errorSubtitle}>El mensaje que buscas no existe o no tienes permisos para verlo.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const primaryColor = ROLE_COLORS[user.tipo];
  const senderColor = ROLE_COLORS[message.remitente.tipo] || '#64748b';
  //const isRead = isMessageReadByUser(message);
  const hasRecipients = hasValidRecipients(message);
  const canReply = canReplyToMessage();

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <SafeAreaView edges={['top']} style={styles.safeAreaTop}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Volver</Text>
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.headerAction}
              onPress={handleArchiveMessage}
            >
              <Text style={styles.headerActionText}>🗂️</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerAction}
              onPress={handleDeleteMessage}
            >
              <Text style={styles.headerActionText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* CONTENIDO PRINCIPAL */}
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContentContainer,
          { paddingBottom: tabBarHeight + 80 } // ESPACIO DINÁMICO PARA EL TAB BAR + BOTÓN
        ]}
      >
        <View style={styles.messageHeader}>
          <View style={[styles.senderAvatar, { backgroundColor: senderColor }]}>
            <Text style={styles.senderAvatarText}>
              {message.remitente.nombre[0]}{message.remitente.apellidos[0]}
            </Text>
          </View>
          
          <View style={styles.senderInfo}>
            <Text style={styles.senderName}>
              {message.remitente.nombre} {message.remitente.apellidos}
            </Text>
            <Text style={styles.senderRole}>
              {message.remitente.tipo}
              {message.remitente.tipo === 'DOCENTE' && ' 👩‍🏫'}
              {message.remitente.tipo === 'ADMIN' && ' ⚙️'}
              {message.remitente.tipo === 'RECTOR' && ' 👑'}
              {message.remitente.tipo === 'ADMINISTRATIVO' && ' 📋'}
              {message.remitente.tipo === 'ACUDIENTE' && ' 👨‍👩‍👧‍👦'}
            </Text>
            <Text style={styles.messageDate}>
              {formatDate(message.createdAt)}
            </Text>
          </View>

          {message.prioridad === 'ALTA' && (
            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>🔴 Alta</Text>
            </View>
          )}
        </View>

        {/* SECCIÓN DE DESTINATARIOS */}
        {hasRecipients ? (
          <View style={styles.recipientsSection}>
            <Text style={styles.recipientsTitle}>
              👥 Destinatarios ({message.destinatarios.length}):
            </Text>
            
            <View style={styles.recipientsList}>
              {message.destinatarios.map((dest, index) => {
                if (!dest || !dest._id) {
                  console.log(`[DEBUG] Destinatario ${index} inválido:`, dest);
                  return null;
                }

                return (
                  <View key={dest._id || index} style={styles.recipientChip}>
                    <View style={[
                      styles.recipientAvatar, 
                      { backgroundColor: ROLE_COLORS[dest.tipo] || '#64748b' }
                    ]}>
                      <Text style={styles.recipientAvatarText}>
                        {dest.nombre?.[0] || '?'}{dest.apellidos?.[0] || '?'}
                      </Text>
                    </View>
                    <View style={styles.recipientInfo}>
                      <Text style={styles.recipientName}>
                        {dest.nombre || 'Sin nombre'} {dest.apellidos || ''}
                      </Text>
                      <Text style={styles.recipientRole}>
                        {dest.tipo || 'Sin tipo'}
                        {dest.tipo === 'DOCENTE' && ' 👩‍🏫'}
                        {dest.tipo === 'ACUDIENTE' && ' 👨‍👩‍👧‍👦'}
                        {dest.tipo === 'ESTUDIANTE' && ' 🎓'}
                        {dest.tipo === 'ADMIN' && ' ⚙️'}
                        {dest.tipo === 'RECTOR' && ' 👑'}
                        {dest.tipo === 'COORDINADOR' && ' 📋'}
                      </Text>
                      {dest.email && (
                        <Text style={styles.recipientEmail}>
                          📧 {dest.email}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.recipientsSection}>
            <View style={styles.noRecipientsContainer}>
              <Text style={styles.noRecipientsIcon}>👤</Text>
              <Text style={styles.noRecipientsTitle}>Sin destinatarios visibles</Text>
              <Text style={styles.noRecipientsSubtitle}>
                {message.tipo === 'BORRADOR' 
                  ? 'Este borrador aún no tiene destinatarios asignados'
                  : 'Los destinatarios no están disponibles para este mensaje'
                }
              </Text>
            </View>
          </View>
        )}

        {/* CONTENIDO DEL MENSAJE */}
        <View style={styles.messageBody}>
          <Text style={styles.messageSubject}>{message.asunto}</Text>
          
          <View style={styles.messageContent}>
            <Text style={styles.messageText}>
              {stripHtmlTags(message.contenido)}
            </Text>
          </View>

          {/* ADJUNTOS */}
          {message.adjuntos && message.adjuntos.length > 0 && (
            <View style={styles.attachmentsSection}>
              <Text style={styles.attachmentsTitle}>
                📎 Archivos Adjuntos ({message.adjuntos.length})
              </Text>
              {message.adjuntos.map((attachment, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.attachmentItem}
                  onPress={() => handleDownloadAttachment(attachment)}
                  activeOpacity={0.7}
                >
                  <View style={styles.attachmentIconContainer}>
                    <Text style={styles.attachmentIcon}>
                      {attachment.tipo.includes('image') ? '🖼️' : 
                       attachment.tipo.includes('pdf') ? '📄' : 
                       attachment.tipo.includes('doc') ? '📝' : 
                       attachment.tipo.includes('xls') ? '📊' : '📄'}
                    </Text>
                  </View>
                  <View style={styles.attachmentInfo}>
                    <Text style={styles.attachmentName}>{attachment.nombre}</Text>
                    <View style={styles.attachmentMeta}>
                      <Text style={styles.attachmentSize}>
                        {Math.round(attachment.tamaño / 1024)} KB
                      </Text>
                      <Text style={styles.attachmentType}>
                        • {attachment.tipo.split('/')[1]?.toUpperCase() || 'ARCHIVO'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.downloadIconContainer}>
                    <Text style={styles.downloadIcon}>⬇️</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* METADATA LIMPIA */}
          <View style={styles.messageMetadata}>
            <Text style={styles.metadataTitle}>Información del mensaje</Text>
            
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Tipo:</Text>
              <Text style={styles.metadataValue}>
                {message.tipo === 'INDIVIDUAL' ? '👤 Individual' : 
                 message.tipo === 'GRUPAL' ? '👥 Grupal' : '📝 Borrador'}
              </Text>
            </View>
            
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Prioridad:</Text>
              <Text style={styles.metadataValue}>
                {message.prioridad === 'ALTA' ? '🔴 Alta' :
                 message.prioridad === 'BAJA' ? '🔵 Baja' : '⚪ Normal'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* BOTÓN FLOTANTE FUERA DEL SCROLLVIEW CON POSICIONAMIENTO ABSOLUTO GLOBAL */}
      {canReply && (
        <View style={[
          styles.floatingButtonContainer,
          { bottom: tabBarHeight + 20 } // DINÁMICO BASADO EN LA ALTURA REAL DEL TAB BAR
        ]}>
          <TouchableOpacity 
            style={[styles.replyButton, { backgroundColor: primaryColor }]}
            onPress={handleReply}
            activeOpacity={0.8}
          >
            <Text style={styles.replyButtonIcon}>💬</Text>
            <Text style={styles.replyButtonText}>Responder</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  safeAreaTop: {
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backButton: {
    padding: 8,
    flex: 1,
  },
  backButtonText: {
    fontSize: 16,
    color: '#6366f1',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
    justifyContent: 'flex-end',
  },
  headerAction: {
    padding: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  headerActionText: {
    fontSize: 18,
  },
  content: {
    flex: 1,
  },
  scrollContentContainer: {
    // paddingBottom se añade dinámicamente en el componente
  },
  messageHeader: {
    backgroundColor: 'white',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  senderAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 4,
  },
  senderAvatarText: {
    fontSize: 18,
    color: 'white',
    fontWeight: '700',
  },
  senderInfo: {
    flex: 1,
  },
  senderName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 2,
  },
  senderRole: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  messageDate: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  priorityBadge: {
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recipientsSection: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  recipientsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  recipientsList: {
    gap: 8,
  },
  recipientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  recipientAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recipientAvatarText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  recipientInfo: {
    flex: 1,
  },
  recipientName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  recipientRole: {
    fontSize: 12,
    color: '#64748b',
  },
  recipientEmail: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  noRecipientsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noRecipientsIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  noRecipientsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 4,
  },
  noRecipientsSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },
  messageBody: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  messageSubject: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
    lineHeight: 28,
  },
  messageContent: {
    marginBottom: 24,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#374151',
  },
  attachmentsSection: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 16,
    marginBottom: 24,
  },
  attachmentsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  attachmentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  attachmentIcon: {
    fontSize: 18,
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  attachmentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentSize: {
    fontSize: 12,
    color: '#64748b',
  },
  attachmentType: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 4,
  },
  downloadIconContainer: {
    padding: 4,
  },
  downloadIcon: {
    fontSize: 16,
  },
  messageMetadata: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 16,
  },
  metadataTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 12,
  },
  metadataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  metadataLabel: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
  },
  metadataValue: {
    fontSize: 13,
    color: '#1e293b',
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  floatingButtonContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 9999, // MUY ALTO PARA ESTAR ENCIMA DE TODO
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10, // MUY ALTO PARA ANDROID
    minWidth: 160,
  },
  replyButtonIcon: {
    fontSize: 18,
    marginRight: 8,
    color: 'white',
  },
  replyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default MessageDetailScreen;