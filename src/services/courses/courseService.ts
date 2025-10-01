// ========================================
// 📁 src/services/courses/courseService.ts - SERVICIO CURSOS MÓVIL ARREGLADO
// ========================================
import axios from 'axios';
import { API_CONFIG } from '../../config/api';
//import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ✅ INTERFACES PARA CURSOS
export interface Course {
  _id: string;
  nombre: string;
  nivel: string;
  grado?: string;
  grupo?: string;
  seccion?: string;
  año_academico?: string;
  anoEscolar?: string;
  estado: 'ACTIVO' | 'INACTIVO' | 'FINALIZADO';
  jornada?: 'MATUTINA' | 'VESPERTINA' | 'NOCTURNA' | 'COMPLETA';
  capacidad?: number;
  director_grupo?: DirectorGrupo;
  estudiantes?: Student[];
  asignaturas?: Subject[];
  // Conteos calculados separadamente
  estudiantesCount?: number;
  asignaturasCount?: number;
  escuelaId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DirectorGrupo {
  _id: string;
  nombre: string;
  apellidos: string;
  email?: string;
}

export interface Student {
  _id: string;
  nombre: string;
  apellidos: string;
  email: string;
  estado?: string;
  fechaNacimiento?: string;
  genero?: string;
}

export interface Subject {
  _id: string;
  nombre: string;
  codigo?: string;
  creditos?: number;
  intensidadHoraria?: number;
  docente?: Teacher;
  docenteId?: string;
  estado?: string;
}

export interface Teacher {
  _id: string;
  nombre: string;
  apellidos: string;
  email?: string;
}

// ✅ PARÁMETROS DE BÚSQUEDA
export interface CourseSearchParams {
  busqueda?: string;
  nivel?: string;
  estado?: string;
  año_academico?: string;
  jornada?: string;
  pagina?: number;
  limite?: number;
}

// ✅ SERVICIO DE CURSOS
class CourseService {
  private async getHeaders() {
    try {
      let token = await AsyncStorage.getItem('@educanexo360_token');
      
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

  /**
   * 📚 Obtener lista de cursos con filtros
   */
  async getCourses(params: CourseSearchParams = {}): Promise<{
    cursos: Course[];
    meta: {
      total: number;
      pagina: number;
      limite: number;
      paginas: number;
    };
  }> {
    try {
      console.log('🔍 Obteniendo cursos con parámetros:', params);

      const headers = await this.getHeaders();
      console.log('🔑 Headers obtenidos:', !!headers.Authorization);

      const queryParams = new URLSearchParams();
      
      // Agregar parámetros de búsqueda SOLO si tienen valor
      if (params.busqueda && params.busqueda.trim()) {
        queryParams.append('busqueda', params.busqueda.trim());
        console.log('🔍 Agregando búsqueda:', params.busqueda);
      }
      if (params.nivel && params.nivel !== 'Todos') {
        queryParams.append('nivel', params.nivel);
        console.log('🏫 Agregando nivel:', params.nivel);
      }
      if (params.estado && params.estado !== 'Todos') {
        queryParams.append('estado', params.estado);
        console.log('📊 Agregando estado:', params.estado);
      }
      if (params.año_academico) {
        queryParams.append('año_academico', params.año_academico);
        console.log('📅 Agregando año académico:', params.año_academico);
      }
      if (params.jornada && params.jornada !== 'Todas') {
        queryParams.append('jornada', params.jornada);
        console.log('🕐 Agregando jornada:', params.jornada);
      }
      if (params.pagina && params.pagina > 1) {
        queryParams.append('pagina', params.pagina.toString());
        console.log('📄 Agregando página:', params.pagina);
      }
      if (params.limite) {
        queryParams.append('limite', params.limite.toString());
        console.log('🔢 Agregando límite:', params.limite);
      }

      console.log('🔗 Query params construidos:', queryParams.toString());

      const url = `${API_CONFIG.BASE_URL}/cursos${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      console.log('🌐 URL completa de petición:', url);
      
      const response = await axios.get(url, { headers });
      
      console.log('📊 Respuesta del backend:', response.data);
      console.log('📊 Datos de cursos recibidos:', response.data.data?.length || 0);
      
      if (response.data.success) {
        const cursos = response.data.data || [];
        
        console.log(`✅ Procesando ${cursos.length} cursos del backend`);
        
        // Procesar y normalizar datos + obtener conteos reales
        const cursosNormalizados = await Promise.all(
          cursos.map(async (curso: any) => {
            const cursoNormalizado = this.normalizeCourse(curso);
            
            // 🔢 Obtener conteos reales de asignaturas
            try {
              const asignaturas = await this.getCourseSubjectsCount(curso._id);
              cursoNormalizado.asignaturasCount = asignaturas;
              console.log(`📚 Curso ${curso.nombre}: ${asignaturas} asignaturas`);
            } catch (error) {
              console.warn(`⚠️ No se pudieron obtener asignaturas para ${curso.nombre}`);
              cursoNormalizado.asignaturasCount = 0;
            }
            
            return cursoNormalizado;
          })
        );
        
        console.log(`✅ ${cursosNormalizados.length} cursos procesados exitosamente`);
        
        // Extraer metadatos de respuesta si existen
        const meta = response.data.meta || {
          total: cursosNormalizados.length,
          pagina: params.pagina || 1,
          limite: params.limite || 10,
          paginas: Math.ceil(cursosNormalizados.length / (params.limite || 10)),
        };
        
        return {
          cursos: cursosNormalizados,
          meta,
        };
      }

      throw new Error(response.data.message || 'Error al obtener cursos');
    } catch (error: any) {
      console.error('❌ Error en getCourses:', error.response?.data || error.message);
      
      // En caso de error, devolver datos de ejemplo para desarrollo
      return this.getFallbackCourses(params);
    }
  }

  /**
   * 📊 Obtener solo el conteo de asignaturas de un curso (optimizado)
   */
  private async getCourseSubjectsCount(courseId: string): Promise<number> {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${API_CONFIG.BASE_URL}/asignaturas?cursoId=${courseId}&limite=1`,
        { headers }
      );

      if (response.data.success) {
        // Si el backend devuelve meta con total, usarlo
        if (response.data.meta && typeof response.data.meta.total === 'number') {
          return response.data.meta.total;
        }
        // Si no, contar los datos devueltos
        const asignaturas = response.data.data || [];
        return asignaturas.length;
      }

      return 0;
    } catch (error) {
      console.warn('⚠️ Error obteniendo conteo de asignaturas:', error);
      return 0;
    }
  }

  /**
   * 📖 Obtener curso específico por ID
   */
  async getCourseById(courseId: string): Promise<Course | null> {
    try {
      console.log('🔍 Obteniendo curso por ID:', courseId);

      const headers = await this.getHeaders();
      const response = await axios.get(
        `${API_CONFIG.BASE_URL}/cursos/${courseId}`,
        { headers }
      );

      if (response.data.success && response.data.data) {
        const curso = this.normalizeCourse(response.data.data);
        
        // Obtener conteos reales para el detalle
        try {
          const [estudiantes, asignaturas] = await Promise.all([
            this.getCourseStudents(courseId),
            this.getCourseSubjects(courseId)
          ]);
          
          curso.estudiantesCount = estudiantes.length;
          curso.asignaturasCount = asignaturas.length;
        } catch (error) {
          console.warn('⚠️ Error obteniendo conteos para detalle del curso');
        }
        
        console.log('✅ Curso obtenido exitosamente:', curso.nombre);
        return curso;
      }

      return null;
    } catch (error: any) {
      console.error('❌ Error en getCourseById:', error.response?.data || error.message);
      
      // Devolver curso de ejemplo para desarrollo
      return this.getFallbackCourse(courseId);
    }
  }

  /**
   * 👥 Obtener estudiantes de un curso
   */
  async getCourseStudents(courseId: string): Promise<Student[]> {
    try {
      console.log('🔍 Obteniendo estudiantes del curso:', courseId);

      const headers = await this.getHeaders();
      const response = await axios.get(
        `${API_CONFIG.BASE_URL}/cursos/${courseId}/estudiantes`,
        { headers }
      );

      if (response.data.success) {
        const estudiantes = response.data.data || [];
        console.log(`✅ ${estudiantes.length} estudiantes obtenidos`);
        return estudiantes;
      }

      return [];
    } catch (error: any) {
      console.error('❌ Error en getCourseStudents:', error.response?.data || error.message);
      
      // Devolver estudiantes de ejemplo
      return this.getFallbackStudents();
    }
  }

  /**
   * 📚 Obtener asignaturas de un curso
   */
  async getCourseSubjects(courseId: string): Promise<Subject[]> {
    try {
      console.log('🔍 Obteniendo asignaturas del curso:', courseId);

      const headers = await this.getHeaders();
      // Usar endpoint de asignaturas con filtro por curso
      const response = await axios.get(
        `${API_CONFIG.BASE_URL}/asignaturas?cursoId=${courseId}&expand=docente`,
        { headers }
      );

      if (response.data.success) {
        const asignaturas = response.data.data || [];
        console.log(`✅ ${asignaturas.length} asignaturas obtenidas`);
        return asignaturas;
      }

      return [];
    } catch (error: any) {
      console.error('❌ Error en getCourseSubjects:', error.response?.data || error.message);
      
      // Devolver asignaturas de ejemplo
      return this.getFallbackSubjects();
    }
  }

  /**
   * 🔧 Normalizar datos del curso
   */
  private normalizeCourse(curso: any): Course {
    console.log('🔧 Normalizando curso:', curso.nombre);
    
    // Contar estudiantes reales
    const estudiantesArray = Array.isArray(curso.estudiantes) ? curso.estudiantes : [];
    const estudiantesCount = estudiantesArray.length;
    
    console.log(`🔧 ${curso.nombre}: ${estudiantesCount} estudiantes encontrados`);
    
    return {
      _id: curso._id,
      nombre: curso.nombre || 'Curso sin nombre',
      nivel: curso.nivel || 'SIN NIVEL',
      grado: curso.grado,
      grupo: curso.grupo || curso.seccion,
      seccion: curso.seccion || curso.grupo,
      año_academico: curso.año_academico || curso.anoEscolar,
      anoEscolar: curso.anoEscolar || curso.año_academico,
      estado: curso.estado || 'ACTIVO',
      jornada: curso.jornada,
      capacidad: curso.capacidad,
      director_grupo: curso.director_grupo,
      estudiantes: estudiantesArray,
      asignaturas: Array.isArray(curso.asignaturas) ? curso.asignaturas : [],
      // Conteos reales
      estudiantesCount,
      asignaturasCount: 0, // Se calculará por separado
      escuelaId: curso.escuelaId,
      createdAt: curso.createdAt,
      updatedAt: curso.updatedAt,
    };
  }

  /**
   * 🆘 Datos de respaldo para desarrollo
   */
  private getFallbackCourses(params: CourseSearchParams) {
    console.log('⚠️ Usando datos de respaldo para cursos');
    
    const cursosFallback: Course[] = [
      {
        _id: '1',
        nombre: 'Noveno A',
        nivel: 'SECUNDARIA',
        grado: '9',
        grupo: 'A',
        año_academico: '2024-2025',
        estado: 'ACTIVO',
        jornada: 'MATUTINA',
        capacidad: 35,
        director_grupo: {
          _id: '101',
          nombre: 'María',
          apellidos: 'González',
          email: 'maria.gonzalez@colegio.edu.co',
        },
        estudiantes: [],
        asignaturas: [],
        estudiantesCount: 32,
        asignaturasCount: 8,
        escuelaId: 'esc1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: '2',
        nombre: 'Décimo B',
        nivel: 'SECUNDARIA',
        grado: '10',
        grupo: 'B',
        año_academico: '2024-2025',
        estado: 'ACTIVO',
        jornada: 'MATUTINA',
        capacidad: 32,
        director_grupo: {
          _id: '102',
          nombre: 'Carlos',
          apellidos: 'Rodríguez',
          email: 'carlos.rodriguez@colegio.edu.co',
        },
        estudiantes: [],
        asignaturas: [],
        estudiantesCount: 28,
        asignaturasCount: 9,
        escuelaId: 'esc1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: '3',
        nombre: 'Undécimo C',
        nivel: 'MEDIA',
        grado: '11',
        grupo: 'C',
        año_academico: '2024-2025',
        estado: 'ACTIVO',
        jornada: 'VESPERTINA',
        capacidad: 28,
        director_grupo: {
          _id: '103',
          nombre: 'Ana',
          apellidos: 'Martínez',
          email: 'ana.martinez@colegio.edu.co',
        },
        estudiantes: [],
        asignaturas: [],
        estudiantesCount: 25,
        asignaturasCount: 10,
        escuelaId: 'esc1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: '4',
        nombre: 'Quinto A',
        nivel: 'PRIMARIA',
        grado: '5',
        grupo: 'A',
        año_academico: '2024-2025',
        estado: 'ACTIVO',
        jornada: 'MATUTINA',
        capacidad: 30,
        director_grupo: {
          _id: '104',
          nombre: 'Pedro',
          apellidos: 'López',
          email: 'pedro.lopez@colegio.edu.co',
        },
        estudiantes: [],
        asignaturas: [],
        estudiantesCount: 30,
        asignaturasCount: 6,
        escuelaId: 'esc1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    // Aplicar filtros básicos
    let filtrados = cursosFallback;
    
    if (params.busqueda) {
      const busqueda = params.busqueda.toLowerCase();
      filtrados = filtrados.filter(curso => 
        curso.nombre.toLowerCase().includes(busqueda) ||
        curso.nivel.toLowerCase().includes(busqueda) ||
        (curso.director_grupo?.nombre || '').toLowerCase().includes(busqueda) ||
        (curso.director_grupo?.apellidos || '').toLowerCase().includes(busqueda)
      );
    }
    
    if (params.nivel && params.nivel !== 'Todos') {
      filtrados = filtrados.filter(curso => curso.nivel === params.nivel);
    }

    if (params.jornada && params.jornada !== 'Todas') {
      filtrados = filtrados.filter(curso => curso.jornada === params.jornada);
    }

    return {
      cursos: filtrados,
      meta: {
        total: filtrados.length,
        pagina: params.pagina || 1,
        limite: params.limite || 10,
        paginas: Math.ceil(filtrados.length / (params.limite || 10)),
      },
    };
  }

  private getFallbackCourse(courseId: string): Course {
    return {
      _id: courseId,
      nombre: 'Noveno A - Ejemplo',
      nivel: 'SECUNDARIA',
      grado: '9',
      grupo: 'A',
      año_academico: '2024-2025',
      estado: 'ACTIVO',
      jornada: 'MATUTINA',
      capacidad: 35,
      director_grupo: {
        _id: '101',
        nombre: 'María',
        apellidos: 'González',
        email: 'maria.gonzalez@colegio.edu.co',
      },
      estudiantes: [],
      asignaturas: [],
      estudiantesCount: 32,
      asignaturasCount: 8,
      escuelaId: 'esc1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  private getFallbackStudents(): Student[] {
    return [
      {
        _id: 'est1',
        nombre: 'Juan',
        apellidos: 'Pérez',
        email: 'juan.perez@estudiante.edu.co',
        estado: 'ACTIVO',
        genero: 'M',
      },
      {
        _id: 'est2',
        nombre: 'María',
        apellidos: 'García',
        email: 'maria.garcia@estudiante.edu.co',
        estado: 'ACTIVO',
        genero: 'F',
      },
      {
        _id: 'est3',
        nombre: 'Carlos',
        apellidos: 'Rodríguez',
        email: 'carlos.rodriguez@estudiante.edu.co',
        estado: 'ACTIVO',
        genero: 'M',
      },
    ];
  }

  private getFallbackSubjects(): Subject[] {
    return [
      {
        _id: 'sub1',
        nombre: 'Matemáticas',
        codigo: 'MAT-09',
        creditos: 4,
        docente: {
          _id: 'doc1',
          nombre: 'Luis',
          apellidos: 'Fernández',
          email: 'luis.fernandez@colegio.edu.co',
        },
        estado: 'ACTIVO',
      },
      {
        _id: 'sub2',
        nombre: 'Español',
        codigo: 'ESP-09',
        creditos: 4,
        docente: {
          _id: 'doc2',
          nombre: 'Carmen',
          apellidos: 'Jiménez',
          email: 'carmen.jimenez@colegio.edu.co',
        },
        estado: 'ACTIVO',
      },
      {
        _id: 'sub3',
        nombre: 'Ciencias Naturales',
        codigo: 'CN-09',
        creditos: 3,
        docente: {
          _id: 'doc3',
          nombre: 'Roberto',
          apellidos: 'Morales',
          email: 'roberto.morales@colegio.edu.co',
        },
        estado: 'ACTIVO',
      },
    ];
  }

  /**
   * 🔧 Utilidades - ACTUALIZADAS PARA USAR CONTEOS REALES
   */
  getGradeDisplay(course: Course): string {
    if (course.grado && course.grupo) {
      const esNumerico = /^\d+$/.test(course.grado);
      const gradoFormateado = esNumerico && !course.grado.includes('°') 
        ? `${course.grado}°` 
        : course.grado;
      return `${gradoFormateado} ${course.grupo}`;
    }
    
    // Extraer del nombre si no hay grado/grupo separados
    const nombreParts = course.nombre.split(' ');
    if (nombreParts.length >= 2) {
      return `${nombreParts[0]} ${nombreParts[1]}`;
    }
    
    return course.nombre;
  }

  getNivelLabel(nivel: string): string {
    switch (nivel) {
      case 'PREESCOLAR': return 'Preescolar';
      case 'PRIMARIA': return 'Primaria';
      case 'SECUNDARIA': return 'Secundaria';
      case 'MEDIA': return 'Media';
      default: return nivel;
    }
  }

  getJornadaLabel(jornada?: string): string {
    switch (jornada) {
      case 'MATUTINA': return 'Matutina';
      case 'VESPERTINA': return 'Vespertina';
      case 'NOCTURNA': return 'Nocturna';
      case 'COMPLETA': return 'Completa';
      default: return 'No especificada';
    }
  }

  getDirectorName(director?: DirectorGrupo): string {
    if (!director) return 'No asignado';
    return `${director.nombre} ${director.apellidos}`;
  }

  // ✅ USAR CONTEOS CALCULADOS
  getStudentCount(course: Course): number {
    // Priorizar el conteo calculado
    if (typeof course.estudiantesCount === 'number') {
      return course.estudiantesCount;
    }
    
    // Fallback al array si existe
    if (Array.isArray(course.estudiantes)) {
      return course.estudiantes.length;
    }
    
    return 0;
  }

  getSubjectCount(course: Course): number {
    // Priorizar el conteo calculado
    if (typeof course.asignaturasCount === 'number') {
      return course.asignaturasCount;
    }
    
    // Fallback al array si existe
    if (Array.isArray(course.asignaturas)) {
      return course.asignaturas.length;
    }
    
    return 0;
  }
}

// ✅ EXPORTAR INSTANCIA SINGLETON
export const courseService = new CourseService();
export default courseService;