import axios from 'axios';
import { API_CONFIG } from '../../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';

export interface Announcement {
  _id: string;
  titulo: string;
  contenido: string;
  creador: {
    _id: string;
    nombre: string;
    apellidos: string;
  } | string;
  escuelaId: string;
  paraEstudiantes: boolean;
  paraDocentes: boolean;
  paraPadres: boolean;
  destacado: boolean;
  estaPublicado: boolean;
  fechaPublicacion?: string;
  archivosAdjuntos: ArchivoAdjunto[];
  lecturas: {
    usuarioId: string;
    fechaLectura: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface ArchivoAdjunto {
  fileId: string;
  nombre: string;
  tipo: string;
  tamaño: number;
}

export interface CreateAnnouncementInput {
  titulo: string;
  contenido: string;
  paraEstudiantes?: boolean;
  paraDocentes?: boolean;
  paraPadres?: boolean;
  destacado?: boolean;
  estaPublicado?: boolean;
}

export interface AnnouncementsListParams {
  pagina?: number;
  limite?: number;
  soloDestacados?: boolean;
  soloPublicados?: boolean;
  paraRol?: string;
  busqueda?: string;
}

class AnnouncementService {
  private async getHeaders() {
    try {
      const token = await AsyncStorage.getItem('@educanexo360_token');
      
      return {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };
    } catch (error) {
      console.error('Error obteniendo headers:', error);
      return {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };
    }
  }

  async getAnnouncements(params: AnnouncementsListParams = {}) {
    try {
      console.log('📢 Obteniendo anuncios con params:', params);
      
      const headers = await this.getHeaders();
      
      const queryParams = new URLSearchParams();
      if (params.pagina) queryParams.append('pagina', params.pagina.toString());
      if (params.limite) queryParams.append('limite', params.limite.toString());
      if (params.soloDestacados) queryParams.append('soloDestacados', 'true');
      if (params.soloPublicados) queryParams.append('soloPublicados', 'true');
      if (params.paraRol) queryParams.append('paraRol', params.paraRol);
      if (params.busqueda) queryParams.append('busqueda', params.busqueda);
      
      const url = `${API_CONFIG.BASE_URL}/anuncios?${queryParams.toString()}`;
      console.log('📡 URL:', url);
      
      const response = await axios.get(url, { headers });
      
      console.log('✅ Anuncios recibidos:', response.data.data?.length || 0);
      
      return {
        anuncios: response.data.data || [],
        meta: response.data.meta || { total: 0, pagina: 1, limite: 10, paginas: 1 }
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo anuncios:', error.response?.data || error.message);
      return { anuncios: [], meta: { total: 0, pagina: 1, limite: 10, paginas: 1 } };
    }
  }

  async getAnnouncementDetail(id: string): Promise<Announcement | null> {
    try {
      console.log('📢 Obteniendo detalle de anuncio:', id);
      
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${API_CONFIG.BASE_URL}/anuncios/${id}`,
        { headers }
      );
      
      console.log('✅ Anuncio obtenido:', response.data.data?.titulo);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Error obteniendo anuncio:', error.response?.data || error.message);
      return null;
    }
  }

  async createAnnouncement(data: CreateAnnouncementInput): Promise<Announcement | null> {
    try {
      console.log('📢 Creando anuncio:', data.titulo);
      
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${API_CONFIG.BASE_URL}/anuncios`,
        data,
        { headers }
      );
      
      console.log('✅ Anuncio creado:', response.data.data?._id);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Error creando anuncio:', error.response?.data || error.message);
      throw error;
    }
  }

  async updateAnnouncement(id: string, data: Partial<CreateAnnouncementInput>): Promise<Announcement | null> {
    try {
      console.log('📢 Actualizando anuncio:', id);
      
      const headers = await this.getHeaders();
      const response = await axios.put(
        `${API_CONFIG.BASE_URL}/anuncios/${id}`,
        data,
        { headers }
      );
      
      console.log('✅ Anuncio actualizado');
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Error actualizando anuncio:', error.response?.data || error.message);
      throw error;
    }
  }

  async publishAnnouncement(id: string): Promise<Announcement | null> {
    try {
      console.log('📢 Publicando anuncio:', id);
      
      const headers = await this.getHeaders();
      const response = await axios.patch(
        `${API_CONFIG.BASE_URL}/anuncios/${id}/publicar`,
        {},
        { headers }
      );
      
      console.log('✅ Anuncio publicado');
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Error publicando anuncio:', error.response?.data || error.message);
      throw error;
    }
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    try {
      console.log('📢 Eliminando anuncio:', id);
      
      const headers = await this.getHeaders();
      await axios.delete(
        `${API_CONFIG.BASE_URL}/anuncios/${id}`,
        { headers }
      );
      
      console.log('✅ Anuncio eliminado');
      return true;
    } catch (error: any) {
      console.error('❌ Error eliminando anuncio:', error.response?.data || error.message);
      return false;
    }
  }

  async downloadAttachment(anuncioId: string, archivoId: string, fileName: string): Promise<string | null> {
    try {
      console.log('📎 Descargando archivo:', fileName);
      
      const token = await AsyncStorage.getItem('@educanexo360_token');
      const fileUri = RNFS.DocumentDirectoryPath + '/' + fileName;
      
      const downloadResult = await RNFS.downloadFile({
        fromUrl: `${API_CONFIG.BASE_URL}/anuncios/${anuncioId}/adjunto/${archivoId}`,
        toFile: fileUri,
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      }).promise;
      
      if (downloadResult.statusCode === 200) {
        console.log('✅ Archivo descargado:', fileUri);
        return fileUri;
      } else {
        console.log('❌ Error descargando archivo:', downloadResult.statusCode);
        return null;
      }
    } catch (error) {
      console.error('❌ Error descargando archivo:', error);
      return null;
    }
  }

  async uploadAttachments(anuncioId: string, files: { uri: string; name: string; type: string }[]): Promise<boolean> {
    try {
      console.log('📎 Subiendo archivos adjuntos:', files.length);
      
      const token = await AsyncStorage.getItem('@educanexo360_token');
      
      const formData = new FormData();
      
      files.forEach((file) => {
        formData.append('archivos', {
          uri: file.uri,
          name: file.name,
          type: file.type
        } as any);
      });
      
      await axios.post(
        `${API_CONFIG.BASE_URL}/anuncios/${anuncioId}/adjuntos`,
        formData,
        {
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'multipart/form-data',
          }
        }
      );
      
      console.log('✅ Archivos subidos exitosamente');
      return true;
    } catch (error: any) {
      console.error('❌ Error subiendo archivos:', error.response?.data || error.message);
      return false;
    }
  }

  async deleteAttachment(anuncioId: string, archivoId: string): Promise<boolean> {
    try {
      console.log('📎 Eliminando archivo adjunto:', archivoId);
      
      const headers = await this.getHeaders();
      await axios.delete(
        `${API_CONFIG.BASE_URL}/anuncios/${anuncioId}/adjuntos/${archivoId}`,
        { headers }
      );
      
      console.log('✅ Archivo eliminado');
      return true;
    } catch (error: any) {
      console.error('❌ Error eliminando archivo:', error.response?.data || error.message);
      return false;
    }
  }
}

export const announcementService = new AnnouncementService();