// src/services/calendarioService.ts
import { apiService } from '../api.service';

//import { Platform } from 'react-native';


// corrige el siguiente import que se encuentra en src/config/api.ts asi export const API_BASE_URL = API_CONFIG.BASE_URL; hazlo
//import { API_BASE_URL } from '@/config/api';
 
import { API_BASE_URL} from '../../config/api';

//import API_BASE_URL from '../../constants/api/endpoints';

export type EventType = 'ACADEMICO' | 'INSTITUCIONAL' | 'CULTURAL' | 'DEPORTIVO' | 'OTRO';
export type EventStatus = 'PENDIENTE' | 'ACTIVO' | 'FINALIZADO' | 'CANCELADO';

export interface IEvento {
  _id: string;
  titulo: string;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  todoElDia: boolean;
  lugar?: string;
  tipo: EventType;
  estado: EventStatus;
  color?: string;
  creadorId: any;
  cursoId?: any;
  escuelaId: string;
  archivoAdjunto?: {
    fileId: string;
    nombre: string;
    tipo: string;
    tamaño: number;
  };
  invitados?: Array<{
    usuarioId: string;
    confirmado: boolean;
    fechaConfirmacion?: string;
  }>;
}

class CalendarioService {
  async obtenerEventos(filtros?: {
  inicio?: string;
  fin?: string;
  cursoId?: string;
  tipo?: string;
  estado?: string;
}): Promise<IEvento[]> {
  try {
    let url = '/calendario';
    if (filtros) {
      const queryParams = Object.entries(filtros)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
        .join('&');
      if (queryParams) {
        url = `${url}?${queryParams}`;
      }
    }

    const response = await apiService.get<IEvento[]>(url);

    if (!response || !response.success || !response.data) {
      throw new Error("Respuesta no válida del backend");
    }

    return response.data;
  } catch (error: any) {
    console.error('Error al obtener eventos:', error.message || error);
    throw error;
  }
}

  async obtenerEventoPorId(id: string): Promise<IEvento> {
  try {
    const response = await apiService.get<IEvento>(`/calendario/${id}`);
    console.log('📦 Evento recibido:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error al obtener evento:', error);
    throw error;
  }
}

  async crearEvento(eventoData: any): Promise<IEvento> {
    try {
      const response = await apiService.post<{ data: IEvento }>('/calendario', eventoData);
      return response.data.data;
    } catch (error: any) {
      console.error('Error al crear evento:', error);
      throw error;
    }
  }

  async actualizarEvento(id: string, eventoData: any): Promise<IEvento> {
    try {
      const response = await apiService.put<{ data: IEvento }>(`/calendario/${id}`, eventoData);
      return response.data.data;
    } catch (error: any) {
      console.error('Error al actualizar evento:', error);
      throw error;
    }
  }

  async eliminarEvento(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiService.delete(`/calendario/${id}`);
      return response.data as { success: boolean; message: string };
    } catch (error: any) {
      console.error('Error al eliminar evento:', error);
      throw error;
    }
  }

  /*async confirmarAsistencia(id: string, confirmado: boolean): Promise<any> {
    try {
      const response = await apiService.post(`/calendario/${id}/confirmar`, { confirmado });
      return response.data;
    } catch (error: any) {
      console.error('Error al confirmar asistencia:', error);
      throw error;
    }
  }*/

  async cambiarEstadoEvento(id: string, estado: EventStatus): Promise<IEvento> {
    try {
      const response = await apiService.put(`/calendario/${id}/estado`, { estado });
      return (response.data as { data: IEvento }).data;
    } catch (error: any) {
      console.error('Error al cambiar estado:', error);
      throw error;
    }
  }

  getAdjuntoUrl(id: string): string {
    return `${API_BASE_URL}/calendario/${id}/adjunto`;
  }
}

export default new CalendarioService();