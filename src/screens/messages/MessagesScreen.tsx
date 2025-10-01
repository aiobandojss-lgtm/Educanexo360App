import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MessageStackParamList } from '../../components/navigation/MessageStack';
import { useAuth } from '../../contexts/AuthContext';
import { messageService, Message, MessageFilters } from '../../services/messages/messageService';
import { ROLE_COLORS } from '../../types/entities/user';

type Bandeja = 'recibidos' | 'enviados' | 'borradores' | 'archivados' | 'eliminados';
type MessagesScreenNavigationProp = NativeStackNavigationProp<MessageStackParamList, 'Messages'>;

class MessageEventBus {
  private listeners: Map<string, Function[]> = new Map();

  subscribe(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  unsubscribe(event: string, callback: Function) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  emit(event: string, data?: any) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }
}

const messageEventBus = new MessageEventBus();

const MessagesScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<MessagesScreenNavigationProp>();
  
  // TODOS LOS useState
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBandeja, setSelectedBandeja] = useState<Bandeja>('recibidos');
  const isMounted = useRef(true);

  // FUNCIONES HELPER (sin hooks)
  const isMessageRead = (message: Message): boolean => {
    const isSender = message.remitente._id === user?._id;
    if (isSender) return true;
    
    if (!message.lecturas || !user) return false;
    return message.lecturas.some(l => l.usuarioId === user._id);
  };

  // TODOS LOS useCallback
  const loadMessages = useCallback(async (refresh = false, showLoading = true) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (showLoading) {
        setLoading(true);
      }

      const filters: MessageFilters = {
        bandeja: selectedBandeja,
        pagina: 1,
        limite: 50,
        busqueda: searchQuery || undefined,
      };

      console.log(`📄 [${selectedBandeja.toUpperCase()}] Cargando mensajes...`);
      const response = await messageService.getMessages(filters);
      
      if (!isMounted.current) return;
      
      setMessages(response.data);

      console.log(`✅ [${selectedBandeja.toUpperCase()}] ${response.data.length} mensajes cargados`);

    } catch (error) {
      console.error(`❌ Error cargando ${selectedBandeja}:`, error);
      if (isMounted.current) {
        Alert.alert('Error de Conexión', 'No se pudieron cargar los mensajes. Verifica tu conexión a internet.');
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [selectedBandeja, searchQuery]);

  const handleArchiveMessage = useCallback(async (messageId: string) => {
    try {
      console.log('🗂️ Archivando mensaje:', messageId);
      
      setMessages(prevMessages => 
        prevMessages.filter(msg => msg._id !== messageId)
      );
      
      await messageService.archiveMessage(messageId);
      
      loadMessages(true, false);
      Alert.alert('Archivado', 'Mensaje movido a archivados');
      
    } catch (error) {
      console.error('❌ Error archivando:', error);
      Alert.alert('Error', 'No se pudo archivar el mensaje');
      loadMessages(true, false);
    }
  }, [loadMessages]);

  const handleDeleteMessage = useCallback(async (messageId: string) => {
    try {
      console.log('🗑️ Eliminando mensaje:', messageId);
      
      setMessages(prevMessages => 
        prevMessages.filter(msg => msg._id !== messageId)
      );
      
      await messageService.deleteMessage(messageId);
      
      loadMessages(true, false);
      Alert.alert('Eliminado', 'Mensaje movido a papelera');
      
    } catch (error) {
      console.error('❌ Error eliminando:', error);
      Alert.alert('Error', 'No se pudo eliminar el mensaje');
      loadMessages(true, false);
    }
  }, [loadMessages]);

  const handleRestoreMessage = useCallback(async (messageId: string) => {
    try {
      console.log('♻️ Restaurando mensaje:', messageId);
      
      setMessages(prevMessages => 
        prevMessages.filter(msg => msg._id !== messageId)
      );
      
      await messageService.restoreMessage(messageId);
      
      loadMessages(true, false);
      Alert.alert('Restaurado', 'Mensaje restaurado correctamente');
      
    } catch (error) {
      console.error('❌ Error restaurando:', error);
      Alert.alert('Error', 'No se pudo restaurar el mensaje');
      loadMessages(true, false);
    }
  }, [loadMessages]);

  const handleUnarchiveMessage = useCallback(async (messageId: string) => {
    try {
      console.log('📤 Desarchivando mensaje:', messageId);
      
      setMessages(prevMessages => 
        prevMessages.filter(msg => msg._id !== messageId)
      );
      
      await messageService.unarchiveMessage(messageId);
      
      loadMessages(true, false);
      Alert.alert('Desarchivado', 'Mensaje movido a recibidos');
      
    } catch (error) {
      console.error('❌ Error desarchivando:', error);
      Alert.alert('Error', 'No se pudo desarchivar el mensaje');
      loadMessages(true, false);
    }
  }, [loadMessages]);

  const handleDeletePermanently = useCallback(async (messageId: string) => {
    Alert.alert(
      'Eliminar Definitivamente',
      '¿Estás seguro? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('💥 Eliminando permanentemente:', messageId);
              
              setMessages(prevMessages => 
                prevMessages.filter(msg => msg._id !== messageId)
              );
              
              await messageService.deletePermanently(messageId);
              
              Alert.alert('Eliminado', 'Mensaje eliminado definitivamente');
              
            } catch (error) {
              console.error('❌ Error eliminando permanentemente:', error);
              Alert.alert('Error', 'No se pudo eliminar el mensaje');
              loadMessages(true, false);
            }
          },
        },
      ]
    );
  }, [loadMessages]);

  const handleSendDraft = useCallback(async (messageId: string) => {
    Alert.alert(
      'Enviar Borrador',
      '¿Deseas enviar este borrador? Se enviarán automáticamente copias a los acudientes si hay estudiantes entre los destinatarios.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar',
          onPress: async () => {
            try {
              console.log('🚀 Iniciando envío de borrador:', messageId);
              
              setMessages(prevMessages => 
                prevMessages.filter(msg => msg._id !== messageId)
              );
              
              await messageService.sendDraft(messageId);
              
              loadMessages(true, false);
              Alert.alert(
                'Enviado ✅', 
                'Borrador enviado correctamente. Las copias a acudientes se enviaron automáticamente.'
              );
              
            } catch (error) {
              console.error('❌ Error enviando borrador:', error);
              Alert.alert('Error', 'No se pudo enviar el borrador');
              loadMessages(true, false);
            }
          },
        },
      ]
    );
  }, [loadMessages]);

  const handleDeleteDraft = useCallback(async (messageId: string) => {
    Alert.alert(
      'Eliminar Borrador',
      '¿Estás seguro de que quieres eliminar este borrador?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('🗑️ Eliminando borrador:', messageId);
              
              setMessages(prevMessages => 
                prevMessages.filter(msg => msg._id !== messageId)
              );
              
              await messageService.deleteDraft(messageId);
              
              Alert.alert('Eliminado', 'Borrador eliminado correctamente');
              
            } catch (error) {
              console.error('❌ Error eliminando borrador:', error);
              Alert.alert('Error', 'No se pudo eliminar el borrador');
              loadMessages(true, false);
            }
          },
        },
      ]
    );
  }, [loadMessages]);

  // TODOS LOS useEffect
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    console.log(`📄 Cambiando a bandeja: ${selectedBandeja}`);
    loadMessages(false, true);
  }, [selectedBandeja, loadMessages]);

  useEffect(() => {
    const searchTimeout = setTimeout(() => {
      if (searchQuery !== '') {
        console.log(`🔍 Buscando: "${searchQuery}"`);
        loadMessages(false, false);
      }
    }, 500);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery, loadMessages]);

  useEffect(() => {
    const handleRefreshAll = () => {
      console.log(`📄 [${selectedBandeja}] Recibido evento de refresco global`);
      loadMessages(true, false);
    };

    const handleRefreshSpecific = (bandejas: Bandeja[]) => {
      if (bandejas.includes(selectedBandeja)) {
        console.log(`📄 [${selectedBandeja}] Recibido evento de refresco específico`);
        loadMessages(true, false);
      }
    };

    messageEventBus.subscribe('refreshAllBandejas', handleRefreshAll);
    messageEventBus.subscribe('refreshSpecificBandejas', handleRefreshSpecific);

    return () => {
      messageEventBus.unsubscribe('refreshAllBandejas', handleRefreshAll);
      messageEventBus.unsubscribe('refreshSpecificBandejas', handleRefreshSpecific);
    };
  }, [selectedBandeja, loadMessages]);

  useFocusEffect(
    useCallback(() => {
      console.log(`🎯 Pantalla enfocada - Refrescando bandeja: ${selectedBandeja}`);
      loadMessages(true, false);
    }, [selectedBandeja, loadMessages])
  );

  // VALIDACIÓN DESPUÉS DE TODOS LOS HOOKS
  if (!user) return null;

  const primaryColor = ROLE_COLORS[user.tipo];

  // FUNCIONES NORMALES (sin hooks)
  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Ahora';
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d`;
    return `${Math.floor(diffInHours / 168)}sem`;
  };

  const getSenderAvatar = (message: Message): string => {
    if (message.tipo === 'GRUPAL') return '🏫';
    
    if (selectedBandeja === 'enviados') {
      const firstRecipient = message.destinatarios?.[0];
      if (firstRecipient) {
        return `${firstRecipient.nombre[0]}${firstRecipient.apellidos[0]}`.toUpperCase();
      }
    }
    
    const sender = message.remitente;
    return `${sender.nombre[0]}${sender.apellidos[0]}`.toUpperCase();
  };

  const getSenderColor = (message: Message): string => {
    if (message.tipo === 'GRUPAL') return '#6366f1';
    
    if (selectedBandeja === 'enviados') {
      const firstRecipient = message.destinatarios?.[0];
      if (firstRecipient) {
        return ROLE_COLORS[firstRecipient.tipo as keyof typeof ROLE_COLORS] || '#64748b';
      }
    }
    
    return ROLE_COLORS[message.remitente.tipo as keyof typeof ROLE_COLORS] || '#64748b';
  };

  const getDisplayName = (message: Message): string => {
    if (message.tipo === 'GRUPAL') {
      return 'Mensaje Grupal';
    }
    
    if (selectedBandeja === 'enviados') {
      const firstRecipient = message.destinatarios?.[0];
      if (firstRecipient) {
        return `${firstRecipient.nombre} ${firstRecipient.apellidos}`;
      }
      return 'Destinatario desconocido';
    } else {
      return `${message.remitente.nombre} ${message.remitente.apellidos}`;
    }
  };

  const getDisplayType = (message: Message): string => {
    if (selectedBandeja === 'enviados') {
      const firstRecipient = message.destinatarios?.[0];
      if (firstRecipient) {
        return firstRecipient.tipo;
      }
      return '';
    } else {
      return message.remitente.tipo;
    }
  };

  const handleMessagePress = async (message: Message) => {
    if (message.tipo === 'BORRADOR') {
      console.log(`📝 Navegando a editar borrador: ${message._id}`);
      (navigation as any).navigate('EditDraft', { draftId: message._id });
    } else {
      console.log(`📖 Navegando a detalle de mensaje: ${message._id}`);
      navigation.navigate('MessageDetail', { messageId: message._id });
    }
  };

  const renderRightActions = (message: Message) => {
    return (
      <View style={styles.swipeActions}>
        {selectedBandeja === 'recibidos' && (
          <TouchableOpacity
            style={[styles.swipeAction, { backgroundColor: '#f59e0b' }]}
            onPress={() => handleArchiveMessage(message._id)}
          >
            <Text style={styles.swipeActionText}>🗂</Text>
            <Text style={styles.swipeActionLabel}>Archivar</Text>
          </TouchableOpacity>
        )}
        
        {selectedBandeja === 'borradores' && (
          <>
            <TouchableOpacity
              style={[styles.swipeAction, { backgroundColor: '#10b981' }]}
              onPress={() => handleSendDraft(message._id)}
            >
              <Text style={styles.swipeActionText}>📤</Text>
              <Text style={styles.swipeActionLabel}>Enviar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.swipeAction, { backgroundColor: '#ef4444' }]}
              onPress={() => handleDeleteDraft(message._id)}
            >
              <Text style={styles.swipeActionText}>🗑️</Text>
              <Text style={styles.swipeActionLabel}>Eliminar</Text>
            </TouchableOpacity>
          </>
        )}
        
        {selectedBandeja !== 'eliminados' && selectedBandeja !== 'borradores' && (
          <TouchableOpacity
            style={[styles.swipeAction, { backgroundColor: '#ef4444' }]}
            onPress={() => handleDeleteMessage(message._id)}
          >
            <Text style={styles.swipeActionText}>🗑️</Text>
            <Text style={styles.swipeActionLabel}>Eliminar</Text>
          </TouchableOpacity>
        )}

        {selectedBandeja === 'eliminados' && (
          <>
            <TouchableOpacity
              style={[styles.swipeAction, { backgroundColor: '#10b981' }]}
              onPress={() => handleRestoreMessage(message._id)}
            >
              <Text style={styles.swipeActionText}>♻️</Text>
              <Text style={styles.swipeActionLabel}>Restaurar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.swipeAction, { backgroundColor: '#dc2626' }]}
              onPress={() => handleDeletePermanently(message._id)}
            >
              <Text style={styles.swipeActionText}>✖</Text>
              <Text style={styles.swipeActionLabel}>Definitivo</Text>
            </TouchableOpacity>
          </>
        )}

        {selectedBandeja === 'archivados' && (
          <TouchableOpacity
            style={[styles.swipeAction, { backgroundColor: '#10b981' }]}
            onPress={() => handleUnarchiveMessage(message._id)}
          >
            <Text style={styles.swipeActionText}>📥</Text>
            <Text style={styles.swipeActionLabel}>Desarchivar</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const handleCreateMessage = () => {
    console.log('➕ Navegando a crear mensaje');
    navigation.navigate('CreateMessage', {
      onSuccess: () => {
        console.log('📄 Mensaje creado exitosamente - Refrescando bandejas');
        loadMessages(true, false);
      }
    } as any);
  };

  const renderMessage = ({ item: message }: { item: Message }) => {
    const isRead = isMessageRead(message);
    const senderAvatar = getSenderAvatar(message);
    const senderColor = getSenderColor(message);
    const displayName = getDisplayName(message);
    const displayType = getDisplayType(message);
    const hasAttachments = message.adjuntos && message.adjuntos.length > 0;

    return (
      <Swipeable renderRightActions={() => renderRightActions(message)}>
        <TouchableOpacity
          style={[
            styles.messageCard,
            !isRead && styles.unreadMessageCard,
            message.tipo === 'BORRADOR' && styles.draftMessageCard
          ]}
          onPress={() => handleMessagePress(message)}
          activeOpacity={0.7}
        >
          {!isRead && (
            <View
              style={[
                styles.unreadDot,
                { backgroundColor: primaryColor }
              ]}
            />
          )}

          <View
            style={[
              styles.avatar,
              { backgroundColor: senderColor }
            ]}
          >
            <Text style={styles.avatarText}>{senderAvatar}</Text>
          </View>

          <View style={styles.messageContent}>
            <View style={styles.messageHeader}>
              <Text
                style={[
                  styles.senderName,
                  !isRead && styles.unreadText
                ]}
                numberOfLines={1}
              >
                {displayName}
                {displayType === 'DOCENTE' && ' 👩‍🏫'}
                {displayType === 'ADMIN' && ' ⚙️'}
                {displayType === 'RECTOR' && ' 👑'}
                {displayType === 'COORDINADOR' && ' 📋'}
                {displayType === 'ACUDIENTE' && ' 👨‍👩‍👧‍👦'}
                {displayType === 'ESTUDIANTE' && ' 🎓'}
              </Text>
              
              <View style={styles.messageTime}>
                <Text style={styles.timeText}>
                  {formatRelativeTime(message.createdAt)}
                </Text>
                {message.prioridad === 'ALTA' && (
                  <Text style={styles.priorityIcon}>🔴</Text>
                )}
                {message.tipo === 'BORRADOR' && (
                  <Text style={styles.draftIcon}>📝</Text>
                )}
              </View>
            </View>

            <Text
              style={[
                styles.messageSubject,
                !isRead && styles.unreadText
              ]}
              numberOfLines={1}
            >
              {message.asunto}
            </Text>

            <Text
              style={styles.messagePreview}
              numberOfLines={2}
            >
              {message.contenido.replace(/<[^>]*>/g, '')}
            </Text>

            <View style={styles.messageIndicators}>
              {hasAttachments && (
                <Text style={styles.attachmentIcon}>📎 {message.adjuntos?.length}</Text>
              )}
              {message.tipo === 'GRUPAL' && (
                <Text style={styles.groupIcon}>👥</Text>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  };

  const renderBandejaTab = (bandeja: Bandeja, icon: string, label: string) => {
    const isSelected = selectedBandeja === bandeja;
    
    return (
      <TouchableOpacity
        style={[
          styles.bandejaTab,
          isSelected && [styles.selectedBandejaTab, { borderBottomColor: primaryColor }]
        ]}
        onPress={() => setSelectedBandeja(bandeja)}
      >
        <Text style={styles.bandejaIcon}>{icon}</Text>
        <Text
          style={[
            styles.bandejaLabel,
            isSelected && [styles.selectedBandejaLabel, { color: primaryColor }]
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const unreadCount = messages.filter(m => !isMessageRead(m)).length;

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>💬 Mensajes</Text>
            {unreadCount > 0 && selectedBandeja === 'recibidos' && (
              <View style={[styles.unreadBadge, { backgroundColor: primaryColor }]}>
                <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="🔍 Buscar mensajes..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
          </View>

          <View style={styles.bandejasTabs}>
            {renderBandejaTab('recibidos', '📥', 'Recibidos')}
            {renderBandejaTab('enviados', '📤', 'Enviados')}
            {(['ADMIN', 'DOCENTE', 'COORDINADOR', 'RECTOR'].includes(user.tipo)) && 
              renderBandejaTab('borradores', '📝', 'Borradores')
            }
            {renderBandejaTab('archivados', '🗂️', 'Archivados')}
            {renderBandejaTab('eliminados', '🗑️', 'Eliminados')}
          </View>
        </View>

        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadMessages(true)}
              tintColor={primaryColor}
            />
          }
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>
                  {selectedBandeja === 'recibidos' ? '📭' : 
                   selectedBandeja === 'enviados' ? '📤' :
                   selectedBandeja === 'borradores' ? '📝' :
                   selectedBandeja === 'archivados' ? '🗂️' : '🗑️'}
                </Text>
                <Text style={styles.emptyTitle}>
                  {selectedBandeja === 'recibidos' ? 'No tienes mensajes' :
                   selectedBandeja === 'enviados' ? 'No has enviado mensajes' :
                   selectedBandeja === 'borradores' ? 'No tienes borradores' :
                   selectedBandeja === 'archivados' ? 'No hay mensajes archivados' :
                   'No hay mensajes eliminados'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {selectedBandeja === 'recibidos' ? 'Los nuevos mensajes aparecerán aquí' :
                   selectedBandeja === 'enviados' ? 'Toca ✏️ para enviar tu primer mensaje' :
                   selectedBandeja === 'borradores' ? 'Los borradores guardados aparecerán aquí' :
                   'Cuando tengas elementos aquí aparecerán en esta lista'}
                </Text>
              </View>
            ) : null
          }
        />
      </SafeAreaView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: primaryColor }]}
        onPress={handleCreateMessage}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>✏️</Text>
      </TouchableOpacity>
    </GestureHandlerRootView>
  );
};

export { messageEventBus };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
  },
  unreadBadge: {
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  unreadBadgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '700',
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  bandejasTabs: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 4,
  },
  bandejaTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  selectedBandejaTab: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  bandejaIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  bandejaLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  selectedBandejaLabel: {
    color: '#1e293b',
    fontWeight: '700',
  },
  messagesList: {
    padding: 20,
    paddingBottom: 120,
  },
  messageCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  unreadMessageCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#6366f1',
    backgroundColor: '#fefeff',
  },
  draftMessageCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
    backgroundColor: '#fefbff',
  },
  unreadDot: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 10,
    height: 10,
    borderRadius: 5,
    zIndex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '700',
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  messageTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '600',
  },
  priorityIcon: {
    marginLeft: 4,
    fontSize: 8,
  },
  draftIcon: {
    marginLeft: 4,
    fontSize: 10,
  },
  messageSubject: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
    marginBottom: 4,
  },
  messagePreview: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 8,
  },
  messageIndicators: {
    flexDirection: 'row',
  },
  attachmentIcon: {
    fontSize: 12,
    marginRight: 8,
    color: '#6366f1',
    fontWeight: '600',
  },
  groupIcon: {
    fontSize: 12,
  },
  unreadText: {
    fontWeight: '700',
    color: '#1e293b',
  },
  swipeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  swipeAction: {
    width: 80,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderRadius: 12,
  },
  swipeActionText: {
    fontSize: 18,
    marginBottom: 4,
  },
  swipeActionLabel: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 140,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    zIndex: 1000,
  },
  fabText: {
    fontSize: 24,
    color: 'white',
  },
});

export default MessagesScreen;