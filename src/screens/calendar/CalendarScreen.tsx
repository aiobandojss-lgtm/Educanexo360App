// src/screens/calendar/CalendarScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Chip,
  FAB,
  IconButton,
  Portal,
  Modal,
  Button,
  //Divider,
  Badge,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import EmptyState from '../../components/common/EmptyState';
import { colors, spacing, typography } from '../../constants/theme';
import calendarioService, { IEvento, EventType, EventStatus } from '../../services/calendar/calendarioService';
import EventDetailModal from '../../screens/calendar/components/EventDetailModal';
import { useNotifications } from '../../components/notifications/NotificationSystem';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
//import { RootStackParamList } from '../../components/navigation/AppNavigator';
import { RootStackParamList } from '../../types/navigation/navigation';

const CalendarScreen: React.FC = () => {
  //const navigation = useNavigation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { user } = useAuth();
  const { showNotification } = useNotifications();
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedFilter, setSelectedFilter] = useState<EventType | 'ALL'>('ALL');
  const [stateFilter, setStateFilter] = useState<EventStatus | 'ALL'>('ACTIVO');
  const [events, setEvents] = useState<IEvento[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<IEvento | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showDayEventsModal, setShowDayEventsModal] = useState(false);
  
  // Permisos según rol
  const canEditEvents = ['ADMIN', 'DOCENTE', 'ADMINISTRATIVO', 'COORDINADOR', 'RECTOR'].includes(user?.tipo || '');
  const canFilterByState = canEditEvents;

  // Cargar eventos
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      const start = startOfMonth(currentMonth);
      const end = endOfMonth(currentMonth);
      
      const filtros: any = {
        inicio: start.toISOString(),
        fin: end.toISOString(),
      };

      if (selectedFilter !== 'ALL') {
        filtros.tipo = selectedFilter;
      }

      if (canFilterByState && stateFilter !== 'ALL') {
        filtros.estado = stateFilter;
      }

      const data = await calendarioService.obtenerEventos(filtros);
      setEvents(data);
    } catch (error) {
      showNotification({ title: 'Error', message: 'Error al cargar eventos', type: 'error' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentMonth, selectedFilter, stateFilter, canFilterByState,showNotification]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEvents();
  };

  // Navegación de mes
  const goToPreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  // Obtener eventos del día
  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const eventDate = parseISO(event.fechaInicio);
      return isSameDay(date, eventDate);
    });
  };

  // Colores y etiquetas
  const getEventTypeColor = (type: EventType) => {
    const typeColors = {
      ACADEMICO: colors.primary,
      INSTITUCIONAL: colors.secondary,
      CULTURAL: colors.purple[500],
      DEPORTIVO: colors.success,
      OTRO: colors.gray[500],
    };
    return typeColors[type] || colors.gray[500];
  };

  const getEventTypeLabel = (type: EventType) => {
    const typeLabels = {
      ACADEMICO: 'Académico',
      INSTITUCIONAL: 'Institucional',
      CULTURAL: 'Cultural',
      DEPORTIVO: 'Deportivo',
      OTRO: 'Otro',
    };
    return typeLabels[type] || 'Otro';
  };

  const getEventStatusColor = (status: EventStatus) => {
    const statusColors = {
      PENDIENTE: colors.warning,
      ACTIVO: colors.success,
      FINALIZADO: colors.gray[500],
      CANCELADO: colors.error,
    };
    return statusColors[status] || colors.gray[500];
  };

  // Manejo de eventos
  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    const dayEvents = getEventsForDay(date);
    if (dayEvents.length > 0) {
      setShowDayEventsModal(true);
    } else if (canEditEvents) {
      Alert.alert(
        'No hay eventos',
        '¿Deseas crear un evento para este día?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Crear evento', 
            onPress: () => navigation.navigate('CreateEvent' as any, { date: date.toISOString() })
          },
        ]
      );
    }
  };

  const handleEventPress = (event: IEvento) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const handleDeleteEvent = async (eventId: string) => {
    Alert.alert(
      'Cancelar evento',
      '¿Estás seguro de que deseas cancelar este evento?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: async () => {
            try {
              await calendarioService.eliminarEvento(eventId);
              showNotification({ title: 'Success', message: 'Evento cancelado exitosamente', type: 'success' });
              loadEvents();
              setShowEventModal(false);
            } catch (error) {
              showNotification({ title: 'Error', message: 'Error al cancelar el evento', type: 'error' });
            }
          },
        },
      ]
    );
  };

  // Renderizar calendario
  const renderCalendarGrid = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const firstDayOfWeek = monthStart.getDay();
    
    // Agregar días vacíos al inicio
    const emptyDays = Array(firstDayOfWeek).fill(null);
    const allDays = [...emptyDays, ...days];

    return (
      <View style={styles.calendarGrid}>
        {/* Días de la semana */}
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day, index) => (
          <View key={index} style={styles.weekDayCell}>
            <Text style={styles.weekDayText}>{day}</Text>
          </View>
        ))}
        
        {/* Días del mes */}
        {allDays.map((day, index) => {
          if (!day) {
            return <View key={index} style={styles.emptyCell} />;
          }

          const dayEvents = getEventsForDay(day);
          const isToday = isSameDay(day, new Date());
          const isSelected = isSameDay(day, selectedDate);

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                isToday && styles.todayCell,
                isSelected && styles.selectedCell,
              ]}
              onPress={() => handleDayPress(day)}
            >
              <View style={styles.dayCellContent}>
                <Text style={[
                  styles.dayNumber,
                  isToday && styles.todayText,
                  isSelected && styles.selectedText,
                ]}>
                  {format(day, 'd')}
                </Text>
                {dayEvents.length > 0 && (
                  <Badge
                    size={16}
                    style={[styles.eventBadge, { backgroundColor: colors.primary }]}
                  >
                    {dayEvents.length}
                  </Badge>
                )}
                {dayEvents.length > 0 && (
                  <View style={styles.eventIndicators}>
                    {dayEvents.slice(0, 3).map((event, i) => (
                      <View
                        key={i}
                        style={[
                          styles.eventDot,
                          { backgroundColor: getEventTypeColor(event.tipo) },
                        ]}
                      />
                    ))}
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  // Renderizar lista de eventos del día seleccionado
  const renderDayEvents = () => {
    const dayEvents = getEventsForDay(selectedDate);

    return (
      <Modal
        visible={showDayEventsModal}
        onDismiss={() => setShowDayEventsModal(false)}
        contentContainerStyle={styles.modal}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            Eventos del {format(selectedDate, 'd \'de\' MMMM', { locale: es })}
          </Text>
          <ScrollView style={styles.modalScroll}>
            {dayEvents.map((event) => (
              <TouchableOpacity
                key={event._id}
                onPress={() => {
                  setShowDayEventsModal(false);
                  handleEventPress(event);
                }}
              >
                <Card style={styles.eventCard}>
                  <View style={styles.eventContent}>
                    <View
                      style={[
                        styles.eventColorBar,
                        { backgroundColor: getEventTypeColor(event.tipo) },
                      ]}
                    />
                    <View style={styles.eventInfo}>
                      <Text style={styles.eventTitle} numberOfLines={1}>
                        {event.titulo}
                      </Text>
                      <Text style={styles.eventDescription} numberOfLines={2}>
                        {event.descripcion}
                      </Text>
                      <View style={styles.eventMeta}>
                        <Chip
                          mode="outlined"
                          compact
                          style={[
                            styles.typeChip,
                            { borderColor: getEventTypeColor(event.tipo) },
                          ]}
                          textStyle={{
                            color: getEventTypeColor(event.tipo),
                            fontSize: 11,
                          }}
                        >
                          {getEventTypeLabel(event.tipo)}
                        </Chip>
                        {canFilterByState && (
                          <Chip
                            compact
                            style={{
                              backgroundColor: getEventStatusColor(event.estado),
                            }}
                            textStyle={{ color: colors.white, fontSize: 11 }}
                          >
                            {event.estado}
                          </Chip>
                        )}
                      </View>
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Button
            mode="text"
            onPress={() => setShowDayEventsModal(false)}
            style={styles.modalButton}
          >
            Cerrar
          </Button>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Estandarizado */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📅 Calendario Escolar</Text>
        <Text style={styles.headerSubtitle}>
          {format(currentMonth, 'MMMM yyyy', { locale: es })}
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Navegación de mes */}
        <View style={styles.monthNavigation}>
          <IconButton
            icon="chevron-left"
            size={28}
            onPress={goToPreviousMonth}
          />
          <TouchableOpacity
            onPress={() => setCurrentMonth(new Date())}
            style={styles.todayButton}
          >
            <Text style={styles.todayButtonText}>Hoy</Text>
          </TouchableOpacity>
          <IconButton
            icon="chevron-right"
            size={28}
            onPress={goToNextMonth}
          />
        </View>

        {/* Filtros */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Chip
              selected={selectedFilter === 'ALL'}
              onPress={() => setSelectedFilter('ALL')}
              style={[styles.filterChip, selectedFilter === 'ALL' && styles.selectedChip]}
            >
              Todos
            </Chip>
            {(['ACADEMICO', 'INSTITUCIONAL', 'CULTURAL', 'DEPORTIVO', 'OTRO'] as const).map((type) => (
              <Chip
                key={type}
                selected={selectedFilter === type}
                onPress={() => setSelectedFilter(type)}
                style={[styles.filterChip, selectedFilter === type && styles.selectedChip]}
              >
                {getEventTypeLabel(type)}
              </Chip>
            ))}
          </ScrollView>
        </View>

        {/* Filtro de estado para roles con permisos */}
        {canFilterByState && (
          <View style={styles.stateFiltersContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Chip
                selected={stateFilter === 'ALL'}
                onPress={() => setStateFilter('ALL')}
                style={[styles.filterChip, stateFilter === 'ALL' && styles.selectedChip]}
              >
                Todos los estados
              </Chip>
              {(['ACTIVO', 'PENDIENTE', 'CANCELADO'] as const).map((state) => (
                <Chip
                  key={state}
                  selected={stateFilter === state}
                  onPress={() => setStateFilter(state)}
                  style={[
                    styles.filterChip,
                    stateFilter === state && styles.selectedChip,
                  ]}
                >
                  {state}
                </Chip>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Calendario */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          renderCalendarGrid()
        )}

        {/* Lista de próximos eventos */}
        <View style={styles.upcomingSection}>
          <Text style={styles.sectionTitle}>Próximos eventos</Text>
          {events.length === 0 ? (
            <EmptyState
              icon="calendar-text"
              title="No hay eventos"
              description="No hay eventos programados para este mes"
            />
          ) : (
            <FlatList
              data={events.slice(0, 5)}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => handleEventPress(item)}>
                  <Card style={styles.eventCard}>
                    <View style={styles.eventContent}>
                      <View
                        style={[
                          styles.eventColorBar,
                          { backgroundColor: getEventTypeColor(item.tipo) },
                        ]}
                      />
                      <View style={styles.eventInfo}>
                        <Text style={styles.eventTitle} numberOfLines={1}>
                          {item.titulo}
                        </Text>
                        <Text style={styles.eventDate}>
                          {format(parseISO(item.fechaInicio), 'd \'de\' MMMM', { locale: es })}
                        </Text>
                        <View style={styles.eventMeta}>
                          <Chip
                            mode="outlined"
                            compact
                            style={[
                              styles.typeChip,
                              { borderColor: getEventTypeColor(item.tipo) },
                            ]}
                            textStyle={{
                              color: getEventTypeColor(item.tipo),
                              fontSize: 11,
                            }}
                          >
                            {getEventTypeLabel(item.tipo)}
                          </Chip>
                          {item.lugar && (
                            <Text style={styles.eventPlace} numberOfLines={1}>
                              📍 {item.lugar}
                            </Text>
                          )}
                        </View>
                      </View>
                      <IconButton
                        icon="chevron-right"
                        size={20}
                        style={styles.chevronIcon}
                      />
                    </View>
                  </Card>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item._id}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* FAB para crear evento (solo roles con permisos) */}
      {canEditEvents && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('CreateEvent' as any)}
        />
      )}

      {/* Modales */}
      <Portal>
        {renderDayEvents()}
        {selectedEvent && (
          <EventDetailModal
            visible={showEventModal}
            event={selectedEvent}
            onDismiss={() => {
              setShowEventModal(false);
              setSelectedEvent(null);
            }}
            onEdit={() => {
              setShowEventModal(false);
              navigation.navigate('CreateEvent', { eventId: selectedEvent._id });
            }}
            onDelete={() => handleDeleteEvent(selectedEvent._id)}
            canEdit={canEditEvents}
            onRefresh={loadEvents}
            userId={user?._id}
            showNotification={showNotification}
          />
        )}
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  // HEADER ESTANDARIZADO
  header: {
    backgroundColor: "#8b5cf6",
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    color: "white",
    fontWeight: "800",
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "white",
    opacity: 0.9,
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  todayButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 20,
  },
  todayButtonText: {
    color: colors.white,
    fontWeight: '600',
  },
  filtersContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  stateFiltersContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  filterChip: {
    marginRight: spacing.sm,
    backgroundColor: colors.surface.secondary,
  },
  selectedChip: {
    backgroundColor: colors.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    marginHorizontal: spacing.md,
    borderRadius: 20,
    padding: spacing.md,
    elevation: 2,
  },
  weekDayCell: {
    width: '14.28%',
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.surface.onSurfaceVariant,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCell: {
    width: '14.28%',
    aspectRatio: 1,
  },
  todayCell: {
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
  },
  selectedCell: {
    backgroundColor: colors.secondary + '30',
    borderRadius: 8,
  },
  dayCellContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  dayNumber: {
    fontSize: 14,
    color: colors.surface.onSurface,
  },
  todayText: {
    color: colors.primary,
    fontWeight: '700',
  },
  selectedText: {
    color: colors.secondary,
    fontWeight: '700',
  },
  eventBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  eventIndicators: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 2,
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 1,
  },
  upcomingSection: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    marginBottom: spacing.md,
  },
  eventCard: {
    marginBottom: spacing.md,
    elevation: 2,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  eventContent: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: 16,
  },
  eventColorBar: {
    width: 4,
  },
  eventInfo: {
    flex: 1,
    padding: spacing.md,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface.onSurface,
    marginBottom: spacing.xs,
  },
  eventDate: {
    fontSize: 14,
    color: colors.surface.onSurfaceVariant,
    marginBottom: spacing.sm,
  },
  eventDescription: {
    fontSize: 14,
    color: colors.surface.onSurfaceVariant,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typeChip: {
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  eventPlace: {
    fontSize: 12,
    color: colors.surface.onSurfaceVariant,
    flex: 1,
  },
  chevronIcon: {
    margin: 0,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    backgroundColor: colors.secondary,
    borderRadius: 28,
  },
  modal: {
    backgroundColor: colors.white,
    margin: spacing.lg,
    borderRadius: 20,
    maxHeight: '80%',
  },
  modalContent: {
    padding: spacing.lg,
  },
  modalTitle: {
    ...typography.h4,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalButton: {
    marginTop: spacing.md,
  },
});

export default CalendarScreen;