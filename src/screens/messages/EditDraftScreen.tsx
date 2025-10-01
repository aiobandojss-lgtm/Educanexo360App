import React, { useState, useEffect, useCallback  } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { messageService, Recipient } from '../../services/messages/messageService';
import { ROLE_COLORS } from '../../types/entities/user';

//import DocumentPicker from 'react-native-document-picker';
import { launchImageLibrary } from 'react-native-image-picker';
//import * as DocumentPicker from 'expo-document-picker';
//import * as ImagePicker from 'expo-image-picker';

interface AttachmentFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

interface ExistingAttachment {
  fileId: string;
  nombre: string;
  tipo: string;
  tamaño: number;
  fechaSubida?: string;
}

const EditDraftScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  
  const [selectedRecipients, setSelectedRecipients] = useState<Recipient[]>([]);
  const [asunto, setAsunto] = useState('');
  const [contenido, setContenido] = useState('');
  const [prioridad, setPrioridad] = useState('NORMAL');
  
  const [existingAttachments, setExistingAttachments] = useState<ExistingAttachment[]>([]);
  const [newAttachments, setNewAttachments] = useState<AttachmentFile[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const params = route.params as any;
  const draftId = params?.draftId;
  const isNewDraft = !draftId;

  const loadDraftData = useCallback(async () => {
  try {
    setInitialLoading(true);
    console.log('📋 Cargando datos del borrador:', draftId);
    
    const draftData = await messageService.getDraftById(draftId);
    
    setAsunto(draftData.asunto || '');
    setContenido(draftData.contenido || '');
    setPrioridad(draftData.prioridad || 'NORMAL');
    
    if (draftData.destinatarios && Array.isArray(draftData.destinatarios)) {
      setSelectedRecipients(draftData.destinatarios);
      console.log(`✅ Destinatarios cargados: ${draftData.destinatarios.length}`);
    }
    
    if (draftData.adjuntos && Array.isArray(draftData.adjuntos) && draftData.adjuntos.length > 0) {
      console.log(`📎 Borrador tiene ${draftData.adjuntos.length} adjuntos existentes`);
      
      const mappedAttachments = draftData.adjuntos.map((adjunto) => ({
        fileId: adjunto.fileId,
        nombre: adjunto.nombre,
        tipo: adjunto.tipo,
        tamaño: adjunto.tamaño,
        fechaSubida: adjunto.fechaSubida || new Date().toISOString(),
      }));
      
      setExistingAttachments(mappedAttachments);
      console.log(`✅ Adjuntos existentes cargados: ${mappedAttachments.length}`);
    } else {
      console.log('📁 Borrador no tiene adjuntos existentes');
      setExistingAttachments([]);
    }
    
    console.log('✅ Datos del borrador cargados exitosamente');
  } catch (error) {
    console.error('❌ Error cargando borrador:', error);
    Alert.alert('Error', 'No se pudo cargar el borrador', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  } finally {
    setInitialLoading(false);
  }
}, [draftId, navigation]);

useEffect(() => {
  if (draftId) {
    loadDraftData();
  } else {
    setInitialLoading(false);
  }
}, [draftId, loadDraftData]);

  const validateFileSize = (files: AttachmentFile[]): boolean => {
    const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB por archivo
    const MAX_TOTAL_SIZE = 10 * 1024 * 1024; // 10MB total
    
    for (const file of files) {
      if (file.size && file.size > MAX_FILE_SIZE) {
        Alert.alert(
          'Archivo muy grande', 
          `El archivo "${file.name}" es muy grande (${Math.round(file.size / (1024 * 1024))}MB). El máximo permitido es 4MB por archivo.`
        );
        return false;
      }
    }
    
    const totalSize = files.reduce((total, file) => total + (file.size || 0), 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      Alert.alert(
        'Archivos muy grandes',
        `El tamaño total es muy grande (${Math.round(totalSize / (1024 * 1024))}MB). Máximo permitido: 10MB total.`
      );
      return false;
    }
    
    return true;
  };

  const handleAttachDocument = async () => {
  // TEMPORALMENTE DESHABILITADO - Document Picker
  Alert.alert(
    'Función Temporal',
    'La función de adjuntar documentos está temporalmente deshabilitada. Puedes continuar editando el borrador.',
    [{ text: 'OK' }]
  );
   /*
    try {
    const result = await DocumentPicker.pick({
      type: [DocumentPicker.types.allFiles],
      allowMultiSelection: true,
    });

    if (result && result.length > 0) {
      const newFiles: AttachmentFile[] = result.map(file => ({
        uri: file.uri,
        name: file.name || 'documento',
        type: file.type || 'application/octet-stream',
        size: file.size,
      }));

      const allNewAttachments = [...newAttachments, ...newFiles];
      if (validateFileSize(allNewAttachments)) {
        setNewAttachments(allNewAttachments);
        setHasUnsavedChanges(true);
        console.log(`📎 ${newFiles.length} documentos agregados`);
      }
    }
  } catch (error) {
    if (DocumentPicker.isCancel(error)) {
      console.log('Usuario canceló');
    } else {
      console.error('❌ Error seleccionando documento:', error);
      Alert.alert('Error', 'No se pudo seleccionar el documento');
    }
  }
    */
};

 const handleAttachImage = async () => {
  try {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.7,
      selectionLimit: 10,
    });

    if (result.assets && result.assets.length > 0) {
      const newFiles: AttachmentFile[] = result.assets.map(asset => ({
        uri: asset.uri || '',
        name: asset.fileName || `imagen_${Date.now()}.jpg`,
        type: asset.type || 'image/jpeg',
        size: asset.fileSize,
      }));

      const allNewAttachments = [...newAttachments, ...newFiles];
      if (validateFileSize(allNewAttachments)) {
        setNewAttachments(allNewAttachments);
        setHasUnsavedChanges(true);
        console.log(`🖼️ ${newFiles.length} imágenes agregadas`);
      }
    }
  } catch (error) {
    console.error('❌ Error seleccionando imagen:', error);
    Alert.alert('Error', 'No se pudo seleccionar la imagen');
  }
};

  const removeExistingAttachment = (index: number) => {
    const attachmentName = existingAttachments[index].nombre;
    
    Alert.alert(
      'Limitación del Sistema',
      `Para eliminar "${attachmentName}" necesitas:
      
1. Eliminar TODOS los adjuntos actuales
2. Agregar solo los archivos que deseas mantener
3. Guardar el borrador

Esta es una limitación del sistema actual. ¿Quieres continuar eliminando TODOS los adjuntos?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar Todos',
          style: 'destructive',
          onPress: () => {
            setExistingAttachments([]);
            setHasUnsavedChanges(true);
            console.log('🗑️ Todos los adjuntos existentes eliminados');
            Alert.alert(
              'Adjuntos Eliminados', 
              'Ahora agrega solo los archivos que deseas mantener y guarda el borrador.'
            );
          }
        }
      ]
    );
  };

  const removeNewAttachment = (index: number) => {
    setNewAttachments(prev => prev.filter((_, i) => i !== index));
    setHasUnsavedChanges(true);
    console.log(`🗑️ Adjunto nuevo ${index} eliminado`);
  };

  const handleSaveDraft = async () => {
    if (!asunto.trim() && !contenido.trim()) {
      Alert.alert('Error', 'Debe escribir al menos el asunto o el contenido');
      return;
    }

    if (newAttachments.length > 0 && !validateFileSize(newAttachments)) {
      return;
    }

    try {
      setLoading(true);
      console.log('💾 Guardando borrador...');

      if (newAttachments.length > 0) {
        const totalExisting = existingAttachments.length;
        const totalNew = newAttachments.length;
        
        if (totalExisting > 0) {
          Alert.alert(
            'Reemplazar Adjuntos',
            `Se reemplazarán ${totalExisting} archivo(s) existente(s) con ${totalNew} archivo(s) nuevo(s). ¿Continuar?`,
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Continuar',
                onPress: async () => {
                  try {
                    const files = newAttachments.map(attachment => ({
                      uri: attachment.uri,
                      type: attachment.type,
                      name: attachment.name,
                    }));

                    const draftData = {
                      asunto: asunto || '(Sin asunto)',
                      contenido: contenido || '',
                      prioridad,
                      destinatarios: selectedRecipients.map(r => r._id),
                      adjuntos: files,
                      id: draftId,
                    };

                    console.log(`💾 Guardando borrador con ${files.length} nuevos adjuntos`);
                    await messageService.saveDraft(draftData);
                    
                    setHasUnsavedChanges(false);
                    Alert.alert(
                      'Borrador Guardado', 
                      'Los cambios se han guardado correctamente',
                      [{ text: 'OK', onPress: () => navigation.goBack() }]
                    );
                  } catch (error) {
                    console.error('❌ Error guardando borrador:', error);
                    Alert.alert('Error', 'No se pudo guardar el borrador');
                  }
                }
              }
            ]
          );
          return;
        } else {
          const files = newAttachments.map(attachment => ({
            uri: attachment.uri,
            type: attachment.type,
            name: attachment.name,
          }));

          const draftData = {
            asunto: asunto || '(Sin asunto)',
            contenido: contenido || '',
            prioridad,
            destinatarios: selectedRecipients.map(r => r._id),
            adjuntos: files,
            id: draftId,
          };

          console.log(`💾 Guardando borrador con ${files.length} nuevos adjuntos`);
          await messageService.saveDraft(draftData);
        }
      } else {
        const draftData = {
          asunto: asunto || '(Sin asunto)',
          contenido: contenido || '',
          prioridad,
          destinatarios: selectedRecipients.map(r => r._id),
          id: draftId,
        };

        console.log('💾 Guardando borrador solo con cambios de texto');
        await messageService.saveDraft(draftData);
      }

      setHasUnsavedChanges(false);
      Alert.alert(
        'Borrador Guardado', 
        isNewDraft ? 'El borrador se ha creado correctamente' : 'Los cambios se han guardado correctamente',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );

    } catch (error) {
      console.error('❌ Error guardando borrador:', error);
      Alert.alert('Error', 'No se pudo guardar el borrador');
    } finally {
      setLoading(false);
    }
  };

  // ========== FUNCIÓN MEJORADA PARA ENVIAR BORRADOR ==========
  const handleSendDraft = async () => {
    if (!draftId) {
      Alert.alert('Error', 'Primero debe guardar el borrador antes de enviarlo');
      return;
    }

    if (!asunto.trim()) {
      Alert.alert('Error', 'El asunto es requerido para enviar el mensaje');
      return;
    }
    
    if (!contenido.trim()) {
      Alert.alert('Error', 'El contenido es requerido para enviar el mensaje');
      return;
    }

    if (selectedRecipients.length === 0) {
      Alert.alert('Error', 'Debe seleccionar al menos un destinatario');
      return;
    }

    Alert.alert(
      'Enviar Borrador',
      'Una vez enviado, el borrador se convertirá en un mensaje y no se podrá editar. \n\n✅ Se enviarán automáticamente copias a los acudientes si hay estudiantes entre los destinatarios.\n\n¿Deseas continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar',
          onPress: async () => {
            try {
              setLoading(true);

              if (hasUnsavedChanges) {
                console.log('💾 Guardando cambios antes de enviar...');
                await handleSaveDraft();
              }
              
              console.log('🚀 Enviando borrador con lógica de copias a acudientes...');
              await messageService.sendDraft(draftId);

              Alert.alert(
                'Mensaje Enviado ✅', 
                'El borrador se ha enviado correctamente.\n\nLas copias a acudientes se enviaron automáticamente si había estudiantes entre los destinatarios.', 
                [{ text: 'OK', onPress: () => navigation.goBack() }]
              );

            } catch (error) {
              console.error('❌ Error enviando borrador:', error);
              Alert.alert('Error', 'No se pudo enviar el borrador');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / (1024 * 1024)) + ' MB';
  };

  const primaryColor = ROLE_COLORS[user?.tipo || 'ESTUDIANTE'];

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          <Text style={styles.loadingText}>
            {isNewDraft ? 'Preparando borrador...' : 'Cargando borrador...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalAttachments = existingAttachments.length + newAttachments.length;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 25}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
          
          <Text style={styles.title}>
            {isNewDraft ? 'Nuevo Borrador' : 'Editar Borrador'}
          </Text>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.draftButton}
              onPress={handleSaveDraft}
              disabled={loading}
            >
              <Text style={styles.draftButtonText}>
                {loading ? 'Guardando...' : 'Guardar'}
              </Text>
            </TouchableOpacity>
            
            {!isNewDraft && (
              <TouchableOpacity
                style={[styles.sendButton, { backgroundColor: primaryColor }]}
                onPress={handleSendDraft}
                disabled={loading}
              >
                <Text style={styles.sendButtonText}>Enviar</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Asunto:</Text>
            <TextInput
              style={styles.input}
              value={asunto}
              onChangeText={(text) => {
                setAsunto(text);
                setHasUnsavedChanges(true);
              }}
              placeholder="Ingresa el asunto..."
              maxLength={100}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mensaje:</Text>
            <TextInput
              style={[styles.input, styles.messageInput]}
              value={contenido}
              onChangeText={(text) => {
                setContenido(text);
                setHasUnsavedChanges(true);
              }}
              placeholder="Escribe tu mensaje aquí..."
              multiline
              numberOfLines={8}
              textAlignVertical="top"
              scrollEnabled
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Adjuntos{totalAttachments > 0 && ` (${totalAttachments})`}:
            </Text>
            
            <View style={styles.attachmentButtons}>
              <TouchableOpacity
                style={styles.attachButton}
                onPress={handleAttachDocument}
              >
                <Text style={styles.attachButtonIcon}>📎</Text>
                <Text style={styles.attachButtonText}>Documento</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.attachButton}
                onPress={handleAttachImage}
              >
                <Text style={styles.attachButtonIcon}>🖼️</Text>
                <Text style={styles.attachButtonText}>Imagen</Text>
              </TouchableOpacity>
            </View>

            {existingAttachments.length > 0 && (
              <View style={styles.attachmentSection}>
                <Text style={styles.attachmentSectionTitle}>Archivos guardados ({existingAttachments.length}):</Text>
                {existingAttachments.map((attachment, index) => (
                  <View key={`existing-${index}`} style={[styles.attachmentItem, styles.existingAttachmentItem]}>
                    <Text style={styles.attachmentIcon}>📄</Text>
                    <View style={styles.attachmentInfo}>
                      <Text style={styles.attachmentName}>{attachment.nombre}</Text>
                      <Text style={styles.attachmentSize}>
                        {formatFileSize(attachment.tamaño)} • Guardado
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeExistingAttachment(index)}
                    >
                      <Text style={styles.removeButtonText}>❌</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                
                <Text style={styles.attachmentNote}>
                  Nota: Para eliminar archivos individuales, elimina todos y agrega solo los que deseas mantener.
                </Text>
              </View>
            )}

            {newAttachments.length > 0 && (
              <View style={styles.attachmentSection}>
                <Text style={styles.attachmentSectionTitle}>Archivos nuevos ({newAttachments.length}):</Text>
                {newAttachments.map((attachment, index) => (
                  <View key={`new-${index}`} style={[styles.attachmentItem, styles.newAttachmentItem]}>
                    <Text style={styles.attachmentIcon}>📄</Text>
                    <View style={styles.attachmentInfo}>
                      <Text style={styles.attachmentName}>{attachment.name}</Text>
                      {attachment.size && (
                        <Text style={styles.attachmentSize}>
                          {formatFileSize(attachment.size)} • Pendiente de guardar
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeNewAttachment(index)}
                    >
                      <Text style={styles.removeButtonText}>❌</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {totalAttachments === 0 && (
              <Text style={styles.noAttachmentsText}>
                No hay archivos adjuntos
              </Text>
            )}

            {existingAttachments.length > 0 && newAttachments.length > 0 && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  Al guardar, los {newAttachments.length} archivo(s) nuevo(s) reemplazarán los {existingAttachments.length} archivo(s) existente(s)
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prioridad:</Text>
            <View style={styles.priorityContainer}>
              {['NORMAL', 'ALTA', 'BAJA'].map((priority) => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityButton,
                    prioridad === priority && { backgroundColor: primaryColor }
                  ]}
                  onPress={() => {
                    setPrioridad(priority);
                    setHasUnsavedChanges(true);
                  }}
                >
                  <Text
                    style={[
                      styles.priorityButtonText,
                      prioridad === priority && styles.selectedPriorityText
                    ]}
                  >
                    {priority === 'ALTA' ? 'Alta' :
                     priority === 'BAJA' ? 'Baja' : 'Normal'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {selectedRecipients.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Destinatarios ({selectedRecipients.length}):
              </Text>
              
              <View style={styles.selectedRecipientsContainer}>
                {selectedRecipients.map((recipient, index) => (
                  <View key={index} style={styles.selectedRecipientChip}>
                    <Text style={styles.selectedRecipientText}>
                      {recipient.nombre} {recipient.apellidos}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedRecipients(prev => prev.filter((_, i) => i !== index));
                        setHasUnsavedChanges(true);
                      }}
                    >
                      <Text style={styles.removeRecipientText}>❌</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              
              <Text style={styles.recipientsNote}>
                Nota: Para agregar más destinatarios, use la pantalla de crear mensaje normal.
              </Text>
            </View>
          )}

          <View style={styles.bottomSpacer} />

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    minWidth: 80,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6366f1',
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 120,
    justifyContent: 'flex-end',
  },
  draftButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#8b5cf6',
    marginRight: 8,
    minWidth: 70,
    alignItems: 'center',
  },
  draftButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
  sendButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    minWidth: 60,
    alignItems: 'center',
  },
  sendButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    fontSize: 16,
  },
  messageInput: {
    height: 120,
    textAlignVertical: 'top',
    maxHeight: 200,
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  attachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flex: 1,
  },
  attachButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  attachButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  attachmentSection: {
    marginBottom: 16,
  },
  attachmentSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  existingAttachmentItem: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  newAttachmentItem: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  attachmentIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  attachmentSize: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  attachmentNote: {
    fontSize: 12,
    color: '#64748b',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 16,
    color: '#ef4444',
  },
  noAttachmentsText: {
    fontSize: 14,
    color: '#94a3b8',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  warningBox: {
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  warningText: {
    fontSize: 13,
    color: '#92400e',
    textAlign: 'center',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  priorityButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  priorityButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  selectedPriorityText: {
    color: 'white',
  },
  selectedRecipientsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  selectedRecipientChip: {
    backgroundColor: '#6366f1',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    margin: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedRecipientText: {
    color: 'white',
    fontSize: 14,
    marginRight: 8,
  },
  removeRecipientText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  recipientsNote: {
    fontSize: 13,
    color: '#64748b',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  bottomSpacer: {
    height: 50,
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
});

export default EditDraftScreen;