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
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { messageService, Recipient, Course } from '../../services/messages/messageService';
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

const CreateMessageScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  
  const [selectedRecipients, setSelectedRecipients] = useState<Recipient[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [availableRecipients, setAvailableRecipients] = useState<Recipient[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [asunto, setAsunto] = useState('');
  const [contenido, setContenido] = useState('');
  const [prioridad, setPrioridad] = useState('NORMAL');
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRecipientModal, setShowRecipientModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [recipientSearch, setRecipientSearch] = useState('');

  const params = route.params as any;
  const isReply = !!params?.originalMessage;
  //const isDraft = !!params?.isDraft;

  const loadAvailableOptions = useCallback(async () => {
  try {
    setLoading(true);
    
    if (user?.tipo === 'ACUDIENTE') {
      const recipients = await messageService.getAvailableRecipients();
      setAvailableRecipients(recipients);
    } else if (user?.tipo === 'ESTUDIANTE') {
      const recipients = await messageService.getAvailableRecipients();
      setAvailableRecipients(recipients);
    } else {
      const [recipients, courses] = await Promise.all([
        messageService.getAvailableRecipients(),
        messageService.getCoursesForMassMessages(),
      ]);
      
      setAvailableRecipients(recipients);
      setAvailableCourses(courses);
    }
    
  } catch (error) {
    console.error('❌ Error cargando opciones:', error);
    Alert.alert('Error', 'No se pudieron cargar las opciones de destinatarios');
  } finally {
    setLoading(false);
  }
}, [user?.tipo]);

useEffect(() => {
  loadAvailableOptions();
  
  if (isReply && params?.originalMessage) {
    const original = params.originalMessage;
    setAsunto(`Re: ${original.asunto}`);
    setSelectedRecipients([original.remitente]);
  }
}, [loadAvailableOptions, isReply, params]);

  // 🔧 VALIDACIÓN DE TAMAÑO DE ARCHIVOS MEJORADA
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
        `El tamaño total de los archivos es muy grande (${Math.round(totalSize / (1024 * 1024))}MB). El máximo permitido es 10MB total.`
      );
      return false;
    }
    
    return true;
  };

  const handleAttachDocument = async () => {
  // TEMPORALMENTE DESHABILITADO - Document Picker
  Alert.alert(
    'Función Temporal',
    'La función de adjuntar documentos está temporalmente deshabilitada. Puedes continuar enviando el mensaje sin adjuntos.',
    [{ text: 'OK' }]
  );
  /*  try {
    const result = await DocumentPicker.pick({
      type: [DocumentPicker.types.allFiles],
      allowMultiSelection: true,
    });

    if (result && result.length > 0) {
      const newAttachments: AttachmentFile[] = result.map(
        (file) => ({
          id: `attachment_${Date.now()}_${Math.random()}`,
          name: file.name || 'documento',
          type: file.type || "application/octet-stream",
          size: file.size || 0,
          uri: file.uri,
        })
      );

      const allAttachments = [...attachments, ...newAttachments];
      if (validateFileSize(allAttachments)) {
        setAttachments(allAttachments);
      }
    }
  } catch (error) {
    if (DocumentPicker.isCancel(error)) {
      console.log('Usuario canceló');
    } else {
      Alert.alert("Error", "No se pudo seleccionar el archivo");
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
      const newAttachments: AttachmentFile[] = result.assets.map(asset => ({
        id: `attachment_${Date.now()}_${Math.random()}`,
        name: asset.fileName || `imagen_${Date.now()}.jpg`,
        type: asset.type || 'image/jpeg',
        size: asset.fileSize || 0,
        uri: asset.uri || '',
      }));

      const allAttachments = [...attachments, ...newAttachments];
      if (validateFileSize(allAttachments)) {
        setAttachments(allAttachments);
      }
    }
  } catch (error) {
    console.error('Error seleccionando imagen:', error);
    Alert.alert('Error', 'No se pudo seleccionar la imagen');
  }
};

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // 🔧 FUNCIÓN MEJORADA: Enviar mensaje con validación completa
  const handleSendMessage = async () => {
    if (!asunto.trim()) {
      Alert.alert('Error', 'El asunto es requerido');
      return;
    }
    
    if (!contenido.trim()) {
      Alert.alert('Error', 'El contenido es requerido');
      return;
    }

    if (selectedRecipients.length === 0 && !selectedCourse) {
      Alert.alert('Error', 'Debe seleccionar al menos un destinatario o curso');
      return;
    }

    // 🔧 VALIDAR ARCHIVOS ANTES DEL ENVÍO
    if (attachments.length > 0 && !validateFileSize(attachments)) {
      return;
    }

    try {
      setLoading(true);

      console.log('📤 Enviando mensaje...');
      console.log('📋 Destinatarios seleccionados:', selectedRecipients.map(r => `${r.nombre} ${r.apellidos} (${r.tipo})`));
      console.log('🏫 Curso seleccionado:', selectedCourse?.nombre || 'Ninguno');
      console.log('📎 Adjuntos:', attachments.length);

      // 🔧 PREPARAR ARCHIVOS DE FORMA CORRECTA
      const files = attachments.length > 0 ? attachments.map(attachment => ({
        uri: attachment.uri,
        type: attachment.type,
        name: attachment.name,
      })) : undefined;

      const messageData = {
        asunto,
        contenido,
        prioridad,
        // 🔧 IMPORTANTE: SIEMPRE ENVIAR destinatarios COMO ARRAY
        destinatarios: selectedRecipients.map(r => r._id),
        // 🔧 IMPORTANTE: SIEMPRE ENVIAR cursoIds COMO ARRAY SI EXISTE
        cursoIds: selectedCourse ? [selectedCourse._id] : undefined,
        adjuntos: files,
      };

      console.log('📊 Datos del mensaje a enviar:', {
        asunto: messageData.asunto,
        destinatarios: messageData.destinatarios.length,
        cursoIds: messageData.cursoIds?.length || 0,
        tieneAdjuntos: !!messageData.adjuntos,
      });

      if (isReply) {
        await messageService.replyMessage(params.originalMessage._id, {
          contenido,
          asunto,
          adjuntos: files,
        });
      } else {
        await messageService.createMessage(messageData);
      }

      Alert.alert('✅ Éxito', 'Mensaje enviado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);

    } catch (error: any) {
      console.error('❌ Error enviando mensaje:', error);
      
      // 🔧 MANEJO MEJORADO DE ERRORES
      let errorMessage = 'No se pudo enviar el mensaje';
      
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // 🔧 FUNCIÓN MEJORADA: Guardar borrador con validación
  const handleSaveDraft = async () => {
    if (!asunto.trim() && !contenido.trim()) {
      Alert.alert('Error', 'Debe escribir al menos el asunto o el contenido');
      return;
    }

    // 🔧 VALIDAR ARCHIVOS ANTES DE GUARDAR
    if (attachments.length > 0 && !validateFileSize(attachments)) {
      return;
    }

    try {
      setLoading(true);

      const files = attachments.length > 0 ? attachments.map(attachment => ({
        uri: attachment.uri,
        type: attachment.type,
        name: attachment.name,
      })) : undefined;

      const draftData = {
        asunto: asunto || '(Sin asunto)',
        contenido: contenido || '',
        prioridad,
        destinatarios: selectedRecipients.map(r => r._id),
        cursoIds: selectedCourse ? [selectedCourse._id] : undefined,
        adjuntos: files,
      };

      console.log('💾 Guardando borrador:', draftData);
      await messageService.saveDraft(draftData);

      Alert.alert('✅ Borrador Guardado', 'El borrador se ha guardado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);

    } catch (error) {
      console.error('❌ Error guardando borrador:', error);
      Alert.alert('Error', 'No se pudo guardar el borrador');
    } finally {
      setLoading(false);
    }
  };

  const filteredRecipients = availableRecipients.filter(recipient =>
    `${recipient.nombre} ${recipient.apellidos}`.toLowerCase().includes(recipientSearch.toLowerCase()) ||
    recipient.email.toLowerCase().includes(recipientSearch.toLowerCase())
  );

  const primaryColor = ROLE_COLORS[user?.tipo || 'ESTUDIANTE'];

  const renderRecipientItem = ({ item }: { item: Recipient }) => (
    <TouchableOpacity
      style={styles.recipientItem}
      onPress={() => {
        setSelectedRecipients(prev => [...prev, item]);
        setShowRecipientModal(false);
        setRecipientSearch('');
      }}
    >
      <View style={[styles.recipientAvatar, { backgroundColor: ROLE_COLORS[item.tipo] || '#64748b' }]}>
        <Text style={styles.recipientAvatarText}>
          {item.nombre[0]}{item.apellidos[0]}
        </Text>
      </View>
      <View style={styles.recipientInfo}>
        <Text style={styles.recipientName}>
          {item.nombre} {item.apellidos}
        </Text>
        <Text style={styles.recipientType}>
          {item.tipo} 
          {item.tipo === 'DOCENTE' && ' 👩‍🏫'}
          {item.tipo === 'ADMIN' && ' ⚙️'}
        </Text>
        {item.infoContextual && (
          <Text style={styles.recipientContext}>{item.infoContextual}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderCourseItem = ({ item }: { item: Course }) => (
    <TouchableOpacity
      style={styles.courseItem}
      onPress={() => {
        setSelectedCourse(item);
        setShowCourseModal(false);
      }}
    >
      <Text style={styles.courseName}>{item.nombre}</Text>
      <Text style={styles.courseStudents}>
        👥 {item.cantidadEstudiantes} estudiantes
      </Text>
    </TouchableOpacity>
  );

  if (loading && availableRecipients.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          <Text style={styles.loadingText}>Cargando opciones...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 25}
      >
        
        {/* 🔧 HEADER CORREGIDO - Layout mejorado */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>← Cancelar</Text>
          </TouchableOpacity>
          
          <Text style={styles.title}>
            {isReply ? 'Responder' : 'Nuevo Mensaje'}
          </Text>
          
          {/* 🔧 BOTONES DE ACCIÓN CON LAYOUT FIJO */}
          <View style={styles.actionButtons}>
            {/* BOTÓN BORRADOR - Solo para roles permitidos */}
            {['ADMIN', 'DOCENTE', 'COORDINADOR', 'RECTOR', 'ADMINISTRATIVO'].includes(user?.tipo || '') && (
              <TouchableOpacity
                style={styles.draftButton}
                onPress={handleSaveDraft}
                disabled={loading}
              >
                <Text style={styles.draftButtonText}>
                  {loading ? '⏳' : '💾'}
                </Text>
              </TouchableOpacity>
            )}
            
            {/* BOTÓN ENVIAR */}
            <TouchableOpacity
              style={[styles.sendButton, { backgroundColor: primaryColor }]}
              onPress={handleSendMessage}
              disabled={loading}
            >
              <Text style={styles.sendButtonText}>
                {loading ? '⏳' : 'Enviar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          
          {/* DESTINATARIOS INDIVIDUALES */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Para:</Text>
            
            {selectedRecipients.length > 0 ? (
              <View style={styles.selectedRecipientsContainer}>
                {selectedRecipients.map((recipient, index) => (
                  <View key={index} style={styles.selectedRecipientChip}>
                    <Text style={styles.selectedRecipientText}>
                      {recipient.nombre} {recipient.apellidos}
                    </Text>
                    <TouchableOpacity
                      onPress={() => setSelectedRecipients(prev => 
                        prev.filter((_, i) => i !== index)
                      )}
                    >
                      <Text style={styles.removeRecipientText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : null}
            
            <TouchableOpacity
              style={styles.selectButton}
              onPress={() => setShowRecipientModal(true)}
            >
              <Text style={styles.selectButtonText}>
                {selectedRecipients.length > 0 
                  ? '+ Agregar más destinatarios' 
                  : 'Seleccionar destinatarios...'
                }
              </Text>
            </TouchableOpacity>
          </View>

          {/* CURSOS */}
          {availableCourses.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>O enviar a todo un curso:</Text>
              
              {selectedCourse ? (
                <View style={styles.selectedCourseContainer}>
                  <Text style={styles.selectedCourseText}>
                    📚 {selectedCourse.nombre} ({selectedCourse.cantidadEstudiantes} estudiantes)
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedCourse(null)}>
                    <Text style={styles.removeCourseText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.selectButton}
                  onPress={() => setShowCourseModal(true)}
                >
                  <Text style={styles.selectButtonText}>Seleccionar curso...</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* ASUNTO */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Asunto:</Text>
            <TextInput
              style={styles.input}
              value={asunto}
              onChangeText={setAsunto}
              placeholder="Ingresa el asunto..."
              maxLength={100}
            />
          </View>

          {/* MENSAJE */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mensaje:</Text>
            <TextInput
              style={[styles.input, styles.messageInput]}
              value={contenido}
              onChangeText={setContenido}
              placeholder="Escribe tu mensaje aquí..."
              multiline
              numberOfLines={8}
              textAlignVertical="top"
              scrollEnabled
            />
          </View>

          {/* ADJUNTOS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Adjuntos:</Text>
            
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

            {attachments.map((attachment, index) => (
              <View key={index} style={styles.attachmentItem}>
                <Text style={styles.attachmentIcon}>📄</Text>
                <View style={styles.attachmentInfo}>
                  <Text style={styles.attachmentName}>{attachment.name}</Text>
                  {attachment.size && (
                    <Text style={styles.attachmentSize}>
                      {Math.round(attachment.size / 1024)} KB
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeAttachment(index)}
                >
                  <Text style={styles.removeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* PRIORIDAD */}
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
                  onPress={() => setPrioridad(priority)}
                >
                  <Text
                    style={[
                      styles.priorityButtonText,
                      prioridad === priority && styles.selectedPriorityText
                    ]}
                  >
                    {priority === 'ALTA' ? '🔴 Alta' :
                     priority === 'BAJA' ? '🔵 Baja' : '⚪ Normal'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.bottomSpacer} />

        </ScrollView>
      </KeyboardAvoidingView>

      {/* MODAL SELECCIÓN DESTINATARIOS */}
      <Modal
        visible={showRecipientModal}
        animationType="slide"
        presentationStyle="formSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRecipientModal(false)}>
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Seleccionar Destinatarios</Text>
            <View style={styles.modalPlaceholder} />
          </View>

          <View style={styles.modalSearchContainer}>
            <TextInput
              style={styles.modalSearchInput}
              value={recipientSearch}
              onChangeText={setRecipientSearch}
              placeholder="🔍 Buscar por nombre o email..."
            />
          </View>

          <FlatList
            data={filteredRecipients}
            renderItem={renderRecipientItem}
            keyExtractor={(item) => item._id}
            style={styles.modalList}
          />
        </SafeAreaView>
      </Modal>

      {/* MODAL SELECCIÓN CURSOS */}
      <Modal
        visible={showCourseModal}
        animationType="slide"
        presentationStyle="formSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCourseModal(false)}>
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Seleccionar Curso</Text>
            <View style={styles.modalPlaceholder} />
          </View>

          <FlatList
            data={availableCourses}
            renderItem={renderCourseItem}
            keyExtractor={(item) => item._id}
            style={styles.modalList}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

// 🔧 ESTILOS CORREGIDOS - Header layout mejorado
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  keyboardView: {
    flex: 1,
  },
  // 🔧 HEADER CORREGIDO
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
  // 🔧 BOTONES DE ACCIÓN CORREGIDOS
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
    justifyContent: 'flex-end',
  },
  draftButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#8b5cf6',
    marginRight: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  draftButtonText: {
    fontSize: 16,
    color: 'white',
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
  selectButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectButtonText: {
    fontSize: 16,
    color: '#64748b',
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
  selectedCourseContainer: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedCourseText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  removeCourseText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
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
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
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
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 16,
    color: '#ef4444',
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#6366f1',
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  modalPlaceholder: {
    width: 60,
  },
  modalSearchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
  },
  modalSearchInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  modalList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  recipientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
  },
  recipientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recipientAvatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  recipientInfo: {
    flex: 1,
  },
  recipientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  recipientType: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  recipientContext: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  courseItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  courseStudents: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
});

export default CreateMessageScreen;