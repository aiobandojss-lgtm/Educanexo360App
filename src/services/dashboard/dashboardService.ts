// src/services/dashboard/dashboardService.ts - CORREGIDO
import axios from 'axios';
import { API_CONFIG } from '../../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DashboardStats {
  mensajesSinLeer: number;
  eventosProximos: number;
  anunciosRecientes: number;
}

export interface EscuelaInfo {
  _id: string;
  nombre: string;
  codigo: string;
  direccion?: string;
  telefono?: string;
  email?: string;
}

interface ApiHeaders {
  Authorization: string;
  'Content-Type': string;
  'Accept': string;
  [key: string]: string;
}

class DashboardService {
  private async getHeaders(): Promise<ApiHeaders> {
    try {
      let tokenFromSecure: string | null = null;
      let tokenFromAsync: string | null = null;
      
      try {
        tokenFromSecure = await AsyncStorage.getItem('@educanexo360_token');
      } catch (e) {
        console.log('⚠️ SecureStore no disponible');
      }
      
      try {
        tokenFromAsync = await AsyncStorage.getItem('@educanexo360_token');
      } catch (e) {
        console.log('⚠️ AsyncStorage error:', e);
      }
      
      const token = tokenFromSecure || tokenFromAsync;
      
      const headers: ApiHeaders = { 
        Authorization: token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };

      return headers;
    } catch (error) {
      console.error('❌ Error crítico obteniendo headers:', error);
      return {
        Authorization: '',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };
    }
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      console.log('📊 Obteniendo estadísticas del dashboard...');
      return await this.calcularEstadisticas();
    } catch (error: any) {
      console.log('📊 Error general:', error.message);
      return {
        mensajesSinLeer: 0,
        eventosProximos: 0,
        anunciosRecientes: 0
      };
    }
  }

  private async calcularEstadisticas(): Promise<DashboardStats> {
    try {
      const headers = await this.getHeaders();

      const axiosConfig = {
        headers,
        timeout: 15000,
        validateStatus: () => true
      };

      // Hacer requests en paralelo
      const [mensajesRes, eventosRes, anunciosRes] = await Promise.all([
        axios.get(`${API_CONFIG.BASE_URL}/mensajes`, axiosConfig),
        axios.get(`${API_CONFIG.BASE_URL}/calendario`, axiosConfig),
        axios.get(`${API_CONFIG.BASE_URL}/anuncios`, axiosConfig)
      ]);

      // Extraer datos
      const mensajes = this.extractData(mensajesRes.data);
      const eventos = this.extractData(eventosRes.data);
      const anuncios = this.extractData(anunciosRes.data);

      // Obtener userId actual
      const userId = await this.getCurrentUserId();

      // Calcular métricas
      const mensajesSinLeer = this.calcularMensajesSinLeer(mensajes, userId);
      const eventosProximos = this.calcularEventosProximos(eventos);
      const anunciosRecientes = this.calcularAnunciosRecientes(anuncios);

      return {
        mensajesSinLeer,
        eventosProximos,
        anunciosRecientes
      };

    } catch (error) {
      console.log('❌ Error en cálculo:', error);
      return {
        mensajesSinLeer: 0,
        eventosProximos: 0,
        anunciosRecientes: 0
      };
    }
  }

  private extractData(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }
    if (response && Array.isArray(response.data)) {
      return response.data;
    }
    if (response && response.success && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  }

  private async getCurrentUserId(): Promise<string | null> {
    try {
      const userStr = await AsyncStorage.getItem('@educanexo360_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return user._id || null;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  private calcularMensajesSinLeer(mensajes: any[], userId: string | null): number {
    if (!userId || !mensajes.length) return 0;

    try {
      let sinLeer = 0;
      mensajes.forEach((mensaje) => {
        // Verificar si el mensaje es para este usuario
        if (mensaje.destinatarios && Array.isArray(mensaje.destinatarios)) {
          const paraEsteUsuario = mensaje.destinatarios.find((d: any) => {
            // Comparar tanto con usuarioId como con _id
            return d.usuarioId === userId || d.usuarioId?._id === userId || d._id === userId;
          });
          
          if (paraEsteUsuario && !paraEsteUsuario.leido) {
            sinLeer++;
          }
        }
      });

      return sinLeer;
    } catch (error) {
      console.log('❌ Error calculando mensajes sin leer:', error);
      return 0;
    }
  }

  private calcularEventosProximos(eventos: any[]): number {
    if (!eventos.length) return 0;

    try {
      const hoy = new Date();
      const enSieteDias = new Date();
      enSieteDias.setDate(hoy.getDate() + 7);

      let proximos = 0;
      eventos.forEach((evento) => {
        if (evento.fechaInicio) {
          const fechaEvento = new Date(evento.fechaInicio);
          const enRango = fechaEvento >= hoy && fechaEvento <= enSieteDias;
          const noCancelado = evento.estado !== 'CANCELADO';
          
          if (enRango && noCancelado) {
            proximos++;
          }
        }
      });

      return proximos;
    } catch (error) {
      console.log('❌ Error calculando eventos próximos: ', error);
      return 0;
    }
  }

  private calcularAnunciosRecientes(anuncios: any[]): number {
    if (!anuncios.length) return 0;

    try {
      const hoy = new Date();
      const haceSieteDias = new Date();
      haceSieteDias.setDate(hoy.getDate() - 7);

      let recientes = 0;
      anuncios.forEach((anuncio) => {
        // CAMBIO IMPORTANTE: No verificar estado PUBLICADO si no existe
        // Considerar todos los anuncios que tengan fecha reciente
        const fecha = anuncio.fechaPublicacion || anuncio.createdAt;
        
        if (fecha) {
          const fechaAnuncio = new Date(fecha);
          const esReciente = fechaAnuncio >= haceSieteDias && fechaAnuncio <= hoy;
          
          // Si el anuncio tiene estado, verificar que no esté ARCHIVADO o BORRADOR
          const noArchivado = !anuncio.estado || (anuncio.estado !== 'ARCHIVADO' && anuncio.estado !== 'BORRADOR');
          
          if (esReciente && noArchivado) {
            recientes++;
          }
        }
      });

      return recientes;
    } catch (error) {
      console.log('❌ Error calculando anuncios recientes:', error);
      return 0;
    }
  }

  async getEscuelaInfo(escuelaId: string): Promise<EscuelaInfo | null> {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(`${API_CONFIG.BASE_URL}/escuelas/${escuelaId}`, { 
        headers,
        timeout: 8000,
        validateStatus: () => true
      });
      
      if (response.status >= 200 && response.status < 300) {
        const escuela = response.data.data || response.data;
        
        return {
          _id: escuela._id,
          nombre: escuela.nombre,
          codigo: escuela.codigo,
          direccion: escuela.direccion,
          telefono: escuela.telefono,
          email: escuela.email
        };
      } else {
        return null;
      }
    } catch (error: any) {
      console.log(`❌ Error obteniendo escuela:`, error.message);
      return null;
    }
  }
}

export const dashboardService = new DashboardService();