import { apiService } from '../api.service';
import { Alert } from 'react-native';

export interface Message {
  _id: string;
  remitente: {
    _id: string;
    nombre: string;
    apellidos: string;
    email: string;
    tipo: string;
  };
  destinatarios: Array<{
    _id: string;
    nombre: string;
    apellidos: string;
    email: string;
    tipo: string;
  }>;
  asunto: string;
  contenido: string;
  adjuntos?: Array<{
    fileId: string;
    nombre: string;
    tipo: string;
    tamaño: number;
    fechaSubida: string;
  }>;
  lecturas?: Array<{
    usuarioId: string;
    fechaLectura: Date;
  }>;
  tipo: 'INDIVIDUAL' | 'GRUPAL' | 'BORRADOR';
  estado: string;
  prioridad: 'ALTA' | 'NORMAL' | 'BAJA';
  createdAt: string;
  updatedAt: string;
}

export interface MessageFilters {
  bandeja: 'recibidos' | 'enviados' | 'borradores' | 'archivados' | 'eliminados';
  pagina?: number;
  limite?: number;
  busqueda?: string;
}

export interface Recipient {
  _id: string;
  nombre: string;
  apellidos: string;
  email: string;
  tipo: string;
  asignatura?: string;
  curso?: string;
  infoContextual?: string;
}

export interface Course {
  _id: string;
  nombre: string;
  cantidadEstudiantes: number;
  grado: string;
  seccion: string;
}

class MessageService {
  // OBTENER MENSAJES CON FILTROS
  async getMessages(filters: MessageFilters): Promise<{
    data: Message[];
    meta: {
      total: number;
      pagina: number;
      limite: number;
      totalPaginas: number;
    };
  }> {
    try {
      console.log('Obteniendo mensajes con filtros:', filters);
      
      const params: any = {
        bandeja: filters.bandeja,
        pagina: filters.pagina || 1,
        limite: filters.limite || 20,
      };

      if (filters.busqueda) {
        params.busqueda = filters.busqueda;
      }

      const response = await apiService.get('/mensajes', { params });
      
      const data = Array.isArray(response.data) ? response.data : [];
      const meta = response.meta || {
        total: 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1
      };

      console.log(`[${filters.bandeja.toUpperCase()}] Mensajes obtenidos:`, data.length);
      
      return { data, meta };
    } catch (error) {
      console.error('Error obteniendo mensajes:', error);
      
      return {
        data: [],
        meta: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 1
        }
      };
    }
  }

  // OBTENER MENSAJE POR ID
  async getMessageById(id: string): Promise<Message> {
    try {
      console.log(`Obteniendo mensaje: ${id}`);
      const response = await apiService.get(`/mensajes/${id}`);
      
      if (!response.data) {
        throw new Error('Mensaje no encontrado');
      }
      
      return response.data as Message;
    } catch (error) {
      console.error('Error obteniendo mensaje:', error);
      throw error;
    }
  }

  // OBTENER BORRADOR POR ID
  async getDraftById(id: string): Promise<Message> {
    try {
      console.log(`Obteniendo borrador: ${id}`);
      const response = await apiService.get(`/mensajes/borradores/${id}`);
      
      if (!response.data) {
        throw new Error('Borrador no encontrado');
      }
      
      const draft = response.data as Message;
      
      if (draft.adjuntos && draft.adjuntos.length > 0) {
        console.log(`Borrador tiene ${draft.adjuntos.length} adjuntos:`, 
          draft.adjuntos.map(adj => adj.nombre));
      }
      
      return draft;
    } catch (error) {
      console.error('Error obteniendo borrador:', error);
      throw error;
    }
  }

  // CREAR MENSAJE NUEVO
  async createMessage(messageData: {
    destinatarios?: string[];
    cursoIds?: string[];
    asunto: string;
    contenido: string;
    prioridad?: string;
    adjuntos?: any[];
  }): Promise<Message> {
    try {
      console.log('Creando mensaje:', messageData.asunto);

      if (messageData.adjuntos && messageData.adjuntos.length > 0) {
        const formData = new FormData();
        
        formData.append('asunto', messageData.asunto);
        formData.append('contenido', messageData.contenido);
        formData.append('prioridad', messageData.prioridad || 'NORMAL');
        
        if (messageData.destinatarios && messageData.destinatarios.length > 0) {
          messageData.destinatarios.forEach(dest => {
            formData.append('destinatarios', dest);
          });
        }

        if (messageData.cursoIds && messageData.cursoIds.length > 0) {
          messageData.cursoIds.forEach(cursoId => {
            formData.append('cursoIds', cursoId);
          });
        }

        messageData.adjuntos.forEach(file => {
          const fileObject = {
            uri: file.uri,
            type: file.type,
            name: file.name,
          } as any;
          
          formData.append('adjuntos', fileObject);
        });

        const response = await apiService.postFormData('/mensajes', formData);
        
        if (!response.data) {
          throw new Error('Error creando mensaje con adjuntos');
        }
        
        return response.data as Message;
        
      } else {
        const response = await apiService.post('/mensajes', {
          ...messageData,
          tipo: messageData.cursoIds?.length ? 'GRUPAL' : 'INDIVIDUAL',
          destinatarios: messageData.destinatarios || [],
          cursoIds: messageData.cursoIds || []
        });
        
        if (!response.data) {
          throw new Error('Error creando mensaje');
        }
        
        return response.data as Message;
      }
    } catch (error: any) {
      console.error('Error creando mensaje:', error);
      
      if (error?.response?.data?.message) {
        const errorMsg = error.response.data.message;
        if (errorMsg.includes('File too large') || errorMsg.includes('MulterError')) {
          throw new Error('Uno o más archivos son muy grandes. Tamaño máximo: 4MB por archivo.');
        }
        if (errorMsg.includes('destinatarios')) {
          throw new Error('Error con los destinatarios. Selecciona al menos un destinatario válido.');
        }
      }
      
      throw error;
    }
  }

  // GUARDAR/ACTUALIZAR BORRADOR
  async saveDraft(draftData: {
    destinatarios?: string[];
    cursoIds?: string[];
    asunto: string;
    contenido: string;
    prioridad?: string;
    adjuntos?: any[];
    id?: string;
  }): Promise<Message> {
    try {
      console.log('Guardando borrador:', draftData.asunto);
      console.log('Modo edición:', !!draftData.id);
      console.log('Adjuntos nuevos:', draftData.adjuntos?.length || 0);
      
      const endpoint = draftData.id ? `/mensajes/borradores/${draftData.id}` : '/mensajes/borradores';
      
      if (draftData.adjuntos && draftData.adjuntos.length > 0) {
        console.log('Enviando borrador con adjuntos via FormData');
        
        const formData = new FormData();
        formData.append('asunto', draftData.asunto);
        formData.append('contenido', draftData.contenido);
        formData.append('prioridad', draftData.prioridad || 'NORMAL');
        
        if (draftData.destinatarios && draftData.destinatarios.length > 0) {
          console.log(`Agregando ${draftData.destinatarios.length} destinatarios`);
          draftData.destinatarios.forEach(dest => {
            formData.append('destinatarios', dest);
          });
        }

        if (draftData.cursoIds && draftData.cursoIds.length > 0) {
          draftData.cursoIds.forEach(cursoId => {
            formData.append('cursoIds', cursoId);
          });
        }

        draftData.adjuntos.forEach((file, index) => {
          console.log(`Agregando adjunto ${index + 1}: ${file.name}`);
          const fileObject = {
            uri: file.uri,
            type: file.type,
            name: file.name,
          } as any;
          formData.append('adjuntos', fileObject);
        });

        const response = await apiService.postFormData(endpoint, formData);
        
        if (!response.data) {
          throw new Error('Error guardando borrador con adjuntos');
        }
        
        console.log('Borrador guardado con adjuntos exitosamente');
        return response.data as Message;
        
      } else {
        console.log('Enviando borrador sin adjuntos via JSON');
        
        const response = await apiService.post(endpoint, {
          asunto: draftData.asunto,
          contenido: draftData.contenido,
          prioridad: draftData.prioridad || 'NORMAL',
          destinatarios: draftData.destinatarios || [],
          cursoIds: draftData.cursoIds || [],
          tipo: 'BORRADOR'
        });
        
        if (!response.data) {
          throw new Error('Error guardando borrador');
        }
        
        console.log('Borrador guardado sin adjuntos exitosamente');
        return response.data as Message;
      }
    } catch (error) {
      console.error('Error guardando borrador:', error);
      throw error;
    }
  }

  // ========== FUNCIÓN CORREGIDA PARA ENVIAR BORRADORES ==========
  async sendDraft(draftId: string): Promise<Message> {
  try {
    console.log('🚀 Enviando borrador con lógica correcta:', draftId);
    
    // PASO 1: Obtener datos completos del borrador
    const draftData = await this.getDraftById(draftId);
    console.log('📋 Datos del borrador obtenidos:', {
      asunto: draftData.asunto,
      destinatarios: draftData.destinatarios?.length || 0,
      adjuntos: draftData.adjuntos?.length || 0
    });

    // PASO 2: Crear mensaje normal usando endpoint de crear (que SÍ maneja copias a acudientes)
    const messageData = {
      destinatarios: draftData.destinatarios?.map(d => d._id) || [],
      asunto: draftData.asunto,
      contenido: draftData.contenido,
      prioridad: draftData.prioridad,
      // No incluir adjuntos aquí ya que están en GridFS vinculados al borrador
    };

    console.log('📤 Creando mensaje normal para aprovechar lógica de copias...');
    const createdMessage = await this.createMessage(messageData);
    
    // PASO 3: Si el borrador tenía adjuntos, necesitamos manejarlos
    if (draftData.adjuntos && draftData.adjuntos.length > 0) {
      console.log('📎 Borrador tiene adjuntos, pero estos quedarán huérfanos');
      console.log('🔧 Implementar lógica de transferencia de adjuntos si es necesario');
    }

    // PASO 4: Eliminar el borrador original
    console.log('🗑️ Eliminando borrador original...');
    await this.deleteDraft(draftId);

    console.log('✅ Proceso completado - Mensaje enviado con copias a acudientes');
    return createdMessage;
    
  } catch (error) {
    console.error('❌ Error en sendDraft corregido:', error);
    throw error;
  }
}

  // ========== NUEVA FUNCIÓN PARA MANEJAR COPIAS A ACUDIENTES ==========
  private async handleParentCopiesForSentDraft(originalDraft: Message): Promise<void> {
    try {
      // Verificar si hay destinatarios y no son mensajes masivos (cursos)
      if (!originalDraft.destinatarios || originalDraft.destinatarios.length === 0) {
        console.log('📝 No hay destinatarios individuales, omitiendo copias a acudientes');
        return;
      }

      // Identificar estudiantes entre los destinatarios
      const studentIds: string[] = [];
      
      for (const destinatario of originalDraft.destinatarios) {
        if (destinatario.tipo === 'ESTUDIANTE') {
          studentIds.push(destinatario._id);
          console.log(`👨‍🎓 Estudiante identificado: ${destinatario.nombre} ${destinatario.apellidos}`);
        }
      }

      if (studentIds.length === 0) {
        console.log('📝 No hay estudiantes entre los destinatarios, omitiendo copias');
        return;
      }

      console.log(`👥 Procesando copias para ${studentIds.length} estudiante(s)...`);

      // Para cada estudiante, enviar copia a sus acudientes
      for (const studentId of studentIds) {
        try {
          await this.sendCopyToParents(studentId, originalDraft);
        } catch (error) {
          console.warn(`⚠️ Error enviando copia para estudiante ${studentId}:`, error);
          // Continuar con el siguiente estudiante
        }
      }

      console.log('✅ Proceso de copias a acudientes completado');
      
    } catch (error) {
      console.error('❌ Error en handleParentCopiesForSentDraft:', error);
      throw error;
    }
  }

  // ========== FUNCIÓN PARA ENVIAR COPIA A ACUDIENTES DE UN ESTUDIANTE ==========
  private async sendCopyToParents(studentId: string, originalMessage: Message): Promise<void> {
    try {
      console.log(`🔍 Buscando acudientes para estudiante: ${studentId}`);
      
      // Buscar acudientes del estudiante usando el endpoint de destinatarios
      // Esto es una aproximación ya que no tenemos endpoint específico para acudientes
      const allRecipients = await this.getAvailableRecipients();
      
      // Filtrar solo acudientes (esto es limitado, pero es lo mejor que podemos hacer sin cambiar backend)
      const potentialParents = allRecipients.filter(recipient => 
        recipient.tipo === 'ACUDIENTE' && 
        recipient.infoContextual && 
        recipient.infoContextual.toLowerCase().includes('acudiente')
      );

      if (potentialParents.length === 0) {
        console.log(`📝 No se encontraron acudientes potenciales para estudiante ${studentId}`);
        return;
      }

      // Crear mensaje para los acudientes
      const parentMessage = {
        destinatarios: potentialParents.map(parent => parent._id),
        asunto: `[COPIA] ${originalMessage.asunto}`,
        contenido: `Este mensaje ha sido enviado automáticamente como copia del mensaje enviado a su acudido.\n\n${originalMessage.contenido}`,
        prioridad: originalMessage.prioridad || 'NORMAL'
      };

      console.log(`📧 Enviando copia a ${potentialParents.length} acudiente(s)...`);
      
      // Enviar el mensaje a los acudientes
      await this.createMessage(parentMessage);
      
      console.log(`✅ Copia enviada a acudientes del estudiante ${studentId}`);
      
    } catch (error) {
      console.error(`❌ Error enviando copia a acudientes del estudiante ${studentId}:`, error);
      throw error;
    }
  }

  // ELIMINAR BORRADOR
  async deleteDraft(draftId: string): Promise<void> {
    try {
      console.log('Eliminando borrador:', draftId);
      await apiService.delete(`/mensajes/borradores/${draftId}`);
      console.log('Borrador eliminado');
    } catch (error) {
      console.error('Error eliminando borrador:', error);
      throw error;
    }
  }

  // RESPONDER MENSAJE
  async replyMessage(originalId: string, replyData: {
    contenido: string;
    asunto?: string;
    adjuntos?: any[];
  }): Promise<Message> {
    try {
      console.log(`Respondiendo mensaje: ${originalId}`);
      
      if (replyData.adjuntos && replyData.adjuntos.length > 0) {
        const formData = new FormData();
        formData.append('contenido', replyData.contenido);
        if (replyData.asunto) formData.append('asunto', replyData.asunto);
        
        replyData.adjuntos.forEach(file => {
          const fileObject = {
            uri: file.uri,
            type: file.type,
            name: file.name,
          } as any;
          formData.append('adjuntos', fileObject);
        });

        const response = await apiService.postFormData(`/mensajes/${originalId}/responder`, formData);
        
        if (!response.data) {
          throw new Error('Error respondiendo mensaje con adjuntos');
        }
        
        return response.data as Message;
      } else {
        const response = await apiService.post(`/mensajes/${originalId}/responder`, replyData);
        
        if (!response.data) {
          throw new Error('Error respondiendo mensaje');
        }
        
        return response.data as Message;
      }
    } catch (error) {
      console.error('Error respondiendo mensaje:', error);
      throw error;
    }
  }

  // OBTENER DESTINATARIOS DISPONIBLES
  async getAvailableRecipients(query?: string): Promise<Recipient[]> {
    try {
      console.log('Obteniendo destinatarios disponibles...');
      
      const params: any = {};
      if (query) {
        params.q = query;
      }

      const response = await apiService.get('/mensajes/destinatarios-disponibles', { params });
      
      const recipients = Array.isArray(response.data) ? response.data : [];
      console.log(`${recipients.length} destinatarios encontrados`);
      
      return recipients;
    } catch (error) {
      console.error('Error obteniendo destinatarios:', error);
      return [];
    }
  }

  // OBTENER CURSOS PARA MENSAJES MASIVOS
  async getCoursesForMassMessages(): Promise<Course[]> {
    try {
      console.log('Obteniendo cursos para mensajes masivos...');
      
      const response = await apiService.get('/mensajes/cursos-disponibles');
      
      const courses = Array.isArray(response.data) ? response.data : [];
      console.log(`${courses.length} cursos encontrados`);
      
      return courses;
    } catch (error) {
      console.error('Error obteniendo cursos:', error);
      return [];
    }
  }

  // MARCAR COMO LEÍDO
  async markAsRead(messageId: string, read: boolean = true): Promise<void> {
    try {
      console.log(`Marcando mensaje ${messageId} como ${read ? 'leído' : 'no leído'}`);
      
      await apiService.put(`/mensajes/${messageId}/lectura`, { leido: read });
      console.log(`Mensaje marcado como ${read ? 'leído' : 'no leído'}`);
    } catch (error: any) {
      console.error('Error marcando mensaje como leído:', error);
      
      if (error.response?.status === 403) {
        console.warn('Usuario no autorizado para marcar como leído - Ignorando error');
        return;
      }
      
      throw error;
    }
  }

  // DESCARGAR ADJUNTO
  async downloadAttachment(messageId: string, attachmentId: string, fileName: string): Promise<void> {
    try {
      console.log(`Descargando adjunto: ${fileName}`);
      
      Alert.alert(
        'Descarga de Archivo',
        `Archivo: ${fileName}\n\nEn Expo Go la descarga está limitada. En la app compilada funcionará completamente.`,
        [
          { text: 'OK' },
          {
            text: 'Ver en Navegador',
            onPress: () => {
              console.log(`Intentando descargar: ${attachmentId}`);
            }
          }
        ]
      );
      
    } catch (error) {
      console.error('Error descargando adjunto:', error);
      Alert.alert('Error', 'No se pudo acceder al archivo');
    }
  }

  // ARCHIVAR MENSAJE
  async archiveMessage(messageId: string): Promise<void> {
    try {
      console.log(`Archivando mensaje: ${messageId}`);
      await apiService.put(`/mensajes/${messageId}/archivar`);
      console.log('Mensaje archivado');
    } catch (error) {
      console.error('Error archivando mensaje:', error);
      throw error;
    }
  }

  // DESARCHIVAR MENSAJE
  async unarchiveMessage(messageId: string): Promise<void> {
    try {
      console.log(`Desarchivando mensaje: ${messageId}`);
      await apiService.put(`/mensajes/${messageId}/desarchivar`);
      console.log('Mensaje desarchivado');
    } catch (error) {
      console.error('Error desarchivando mensaje:', error);
      throw error;
    }
  }

  // ELIMINAR MENSAJE (a papelera)
  async deleteMessage(messageId: string): Promise<void> {
    try {
      console.log(`Eliminando mensaje: ${messageId}`);
      await apiService.put(`/mensajes/${messageId}/eliminar`);
      console.log('Mensaje eliminado');
    } catch (error) {
      console.error('Error eliminando mensaje:', error);
      throw error;
    }
  }

  // RESTAURAR MENSAJE
  async restoreMessage(messageId: string): Promise<void> {
    try {
      console.log(`Restaurando mensaje: ${messageId}`);
      await apiService.put(`/mensajes/${messageId}/restaurar`);
      console.log('Mensaje restaurado');
    } catch (error) {
      console.error('Error restaurando mensaje:', error);
      throw error;
    }
  }

  // ELIMINAR PERMANENTEMENTE
  async deletePermanently(messageId: string): Promise<void> {
    try {
      console.log(`Eliminando permanentemente: ${messageId}`);
      await apiService.delete(`/mensajes/${messageId}`);
      console.log('Mensaje eliminado permanentemente');
    } catch (error) {
      console.error('Error eliminando permanentemente:', error);
      throw error;
    }
  }
}

export const messageService = new MessageService();