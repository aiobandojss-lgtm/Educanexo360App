// src/screens/calendar/CreateEditEventScreen.tsx
import React, { useState, useEffect, useCallback  } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  TextInput,
  Button,
  HelperText,
  Switch,
  SegmentedButtons,
  RadioButton,
  Divider,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import AppHeader from '../../components/common/AppHeader';
import { colors, spacing } from '../../constants/theme';
import calendarioService, { EventType } from '../../services/calendar/calendarioService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../components/notifications/NotificationSystem';

const CreateEditEventScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { showNotification } = useNotifications();

  const { eventId, date } = route.params as { eventId?: string; date?: string };
  const initialDate = date ? parseISO(date) : new Date();
  const isEditMode = !!eventId;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fechaInicio: initialDate,
    fechaFin: initialDate,
    todoElDia: false,
    lugar: '',
    tipo: 'ACADEMICO' as EventType,
    estado: 'ACTIVO',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDatePicker, setShowDatePicker] = useState<{
    show: boolean;
    field: 'fechaInicio' | 'fechaFin';
    mode: 'date' | 'time';
  }>({ show: false, field: 'fechaInicio', mode: 'date' });

  // Verificar permisos
  const canApproveEvents = ['ADMIN', 'DOCENTE', 'ADMINISTRATIVO', 'COORDINADOR', 'RECTOR'].includes(user?.tipo || '');

  const loadEvent = useCallback(async () => {
  try {
    setLoading(true);
    console.log("🔍 Buscando evento con ID:", eventId);
    const event = await calendarioService.obtenerEventoPorId(eventId);
    console.log("📦 Evento recibido:", event);

    if (!event || !event.fechaFin) {
      throw new Error("Evento no válido o incompleto");
    }

    setFormData({
      titulo: event.titulo || '',
      descripcion: event.descripcion || '',
      fechaInicio: parseISO(event.fechaInicio),
      fechaFin: parseISO(event.fechaFin),
      todoElDia: event.todoElDia,
      lugar: event.lugar || '',
      tipo: event.tipo,
      estado: event.estado,
    });
  } catch (error) {
    console.error("Error en loadEvent:", error);
    showNotification({ title: 'Error', message: 'No se pudo cargar el evento', type: 'error' });
    navigation.goBack();
  } finally {
    setLoading(false);
  }
}, [eventId, showNotification, navigation]);

  useEffect(() => {
    if (isEditMode && eventId) {
      loadEvent();
    }
  }, [isEditMode, eventId, loadEvent]);
  
  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.titulo.trim()) {
      newErrors.titulo = 'El título es obligatorio';
    }
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es obligatoria';
    }
    if (formData.fechaFin < formData.fechaInicio) {
      newErrors.fechaFin = 'La fecha de fin debe ser posterior a la de inicio';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      setSaving(true);
      
      const eventData = {
        ...formData,
        fechaInicio: formData.fechaInicio.toISOString(),
        fechaFin: formData.fechaFin.toISOString(),
        estado: canApproveEvents ? formData.estado : 'PENDIENTE',
      };

      if (isEditMode) {
        await calendarioService.actualizarEvento(eventId, eventData);
        showNotification({ title: 'Éxito', message: 'Evento actualizado exitosamente', type: 'success' });
      } else {
        await calendarioService.crearEvento(eventData);
        showNotification({
          title: canApproveEvents && formData.estado === 'ACTIVO' ? 'Éxito' : 'Información',
          message: canApproveEvents && formData.estado === 'ACTIVO'
            ? 'Evento creado y publicado exitosamente'
            : 'Evento creado. Pendiente de aprobación',
          type: 'success'
        });
      }

      navigation.goBack();
    } catch (error) {
      showNotification({ title: 'Error', message: 'Error al guardar el evento', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker({ ...showDatePicker, show: false });
    if (selectedDate) {
      if (showDatePicker.mode === 'date') {
        const newDate = new Date(formData[showDatePicker.field]);
        newDate.setFullYear(selectedDate.getFullYear());
        newDate.setMonth(selectedDate.getMonth());
        newDate.setDate(selectedDate.getDate());
        setFormData({ ...formData, [showDatePicker.field]: newDate });
      } else {
        const newDate = new Date(formData[showDatePicker.field]);
        newDate.setHours(selectedDate.getHours());
        newDate.setMinutes(selectedDate.getMinutes());
        setFormData({ ...formData, [showDatePicker.field]: newDate });
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <AppHeader
          title={isEditMode ? 'Editar Evento' : 'Nuevo Evento'}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

if (!formData.fechaInicio || !formData.fechaFin) {
  return (
    <SafeAreaView style={styles.container}>
      <AppHeader
        title={isEditMode ? 'Editar Evento' : 'Nuevo Evento'}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    </SafeAreaView>
  );
}

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader
              title={isEditMode ? 'Editar Evento' : 'Nuevo Evento'}
              onBack={() => navigation.goBack()}
            />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            {/* Título */}
            <TextInput
              label="Título del evento"
              value={formData.titulo}
              onChangeText={(text) => setFormData({ ...formData, titulo: text })}
              mode="outlined"
              error={!!errors.titulo}
              style={styles.input}
            />
            {errors.titulo && (
              <HelperText type="error" visible={!!errors.titulo}>
                {errors.titulo}
              </HelperText>
            )}

            {/* Descripción */}
            <TextInput
              label="Descripción"
              value={formData.descripcion}
              onChangeText={(text) => setFormData({ ...formData, descripcion: text })}
              mode="outlined"
              multiline
              numberOfLines={4}
              error={!!errors.descripcion}
              style={styles.input}
            />
            {errors.descripcion && (
              <HelperText type="error" visible={!!errors.descripcion}>
                {errors.descripcion}
              </HelperText>
            )}

            {/* Tipo de evento */}
            <View style={styles.section}>
              <SegmentedButtons
                value={formData.tipo}
                onValueChange={(value) => setFormData({ ...formData, tipo: value as EventType })}
                buttons={[
                  { value: 'ACADEMICO', label: 'Académico' },
                  { value: 'CULTURAL', label: 'Cultural' },
                  { value: 'DEPORTIVO', label: 'Deportivo' },
                  { value: 'INSTITUCIONAL', label: 'Institucional' },
                  { value: 'OTRO', label: 'Otro' },
                ]}
                style={styles.segmented}
                theme={{
                    colors: {
                    secondaryContainer: colors.secondary,      // Fondo botón seleccionado
                    onSecondaryContainer: colors.white,        // Texto botón seleccionado
                    },
                }}
              />
            </View>

            {/* Todo el día */}
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text>Todo el día</Text>
              </View>
              <Switch
                value={formData.todoElDia}
                onValueChange={(value) => setFormData({ ...formData, todoElDia: value })}
                color={colors.primary}
              />
            </View>

            {/* Fechas */}
            <View style={styles.dateRow}>
              <Button
                mode="outlined"
                onPress={() => setShowDatePicker({
                  show: true,
                  field: 'fechaInicio',
                  mode: 'date'
                })}
                style={styles.dateButton}
              >
                {format(formData.fechaInicio, 'dd/MM/yyyy')}
              </Button>
              
              {!formData.todoElDia && (
                <Button
                  mode="outlined"
                  onPress={() => setShowDatePicker({
                    show: true,
                    field: 'fechaInicio',
                    mode: 'time'
                  })}
                  style={styles.dateButton}
                >
                  {format(formData.fechaInicio, 'HH:mm')}
                </Button>
              )}
            </View>

            <View style={styles.dateRow}>
              <Button
                mode="outlined"
                onPress={() => setShowDatePicker({
                  show: true,
                  field: 'fechaFin',
                  mode: 'date'
                })}
                style={styles.dateButton}
              >
                {format(formData.fechaFin, 'dd/MM/yyyy')}
              </Button>
              
              {!formData.todoElDia && (
                <Button
                  mode="outlined"
                  onPress={() => setShowDatePicker({
                    show: true,
                    field: 'fechaFin',
                    mode: 'time'
                  })}
                  style={styles.dateButton}
                >
                  {format(formData.fechaFin, 'HH:mm')}
                </Button>
              )}
            </View>
            {errors.fechaFin && (
              <HelperText type="error" visible={!!errors.fechaFin}>
                {errors.fechaFin}
              </HelperText>
            )}

            {/* Lugar */}
            <TextInput
              label="Lugar (opcional)"
              value={formData.lugar}
              onChangeText={(text) => setFormData({ ...formData, lugar: text })}
              mode="outlined"
              style={styles.input}
            />

            {/* Estado (solo para usuarios con permisos) */}
            {canApproveEvents && (
              <View style={styles.section}>
                <Text>Estado del evento</Text>
                <RadioButton.Group
                  onValueChange={(value) => setFormData({ ...formData, estado: value })}
                  value={formData.estado}
                >
                  <RadioButton.Item label="Activo (visible para todos)" value="ACTIVO" />
                  <RadioButton.Item label="Pendiente (requiere aprobación)" value="PENDIENTE" />
                </RadioButton.Group>
              </View>
            )}

            <Divider style={styles.divider} />

            {/* Botones de acción */}
            <View style={styles.actions}>
              <Button
                mode="outlined"
                onPress={() => navigation.goBack()}
                style={styles.actionButton}
              >
                Cancelar
              </Button>
              <Button
                mode="contained"
                onPress={handleSave}
                loading={saving}
                disabled={saving}
                style={styles.actionButton}
              >
                {isEditMode ? 'Actualizar' : 'Crear'}
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {showDatePicker.show && (
        <DateTimePicker
          value={formData[showDatePicker.field]}
          mode={showDatePicker.mode}
          is24Hour={true}
          display="default"
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.main,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    padding: spacing.lg,
  },
  input: {
    marginBottom: spacing.md,
  },
  section: {
    marginVertical: spacing.lg,
  },
  segmented: {
    marginTop: spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  switchLabel: {
    flex: 1,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  dateButton: {
    flex: 1,
  },
  divider: {
    marginVertical: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
});

export default CreateEditEventScreen;