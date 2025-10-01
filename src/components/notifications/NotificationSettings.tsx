import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNotifications } from '../../hooks/useNotifications';

const NotificationSettings: React.FC = () => {
  const { settings, updateSettings, testNotification, isReady, loading, error } = useNotifications();
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleToggle = async (key: string, value: boolean) => {
    if (!localSettings) return;
    
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    await updateSettings(newSettings);
  };

  const handleTestNotification = async () => {
    if (!isReady) {
      Alert.alert('Error', 'Las notificaciones no están configuradas correctamente');
      return;
    }
    
    try {
      await testNotification();
      Alert.alert('Prueba enviada', 'Deberías recibir una notificación de prueba');
    } catch (err) {
      Alert.alert('Error', 'No se pudo enviar la notificación de prueba');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando configuraciones...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  if (!localSettings) {
    return (
      <View style={styles.container}>
        <Text>No se pudieron cargar las configuraciones</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Configuración de Notificaciones</Text>
        
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Habilitar notificaciones</Text>
          <Switch
            value={localSettings.enabled}
            onValueChange={(value) => handleToggle('enabled', value)}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Notificaciones de mensajes</Text>
          <Switch
            value={localSettings.messageNotifications}
            onValueChange={(value) => handleToggle('messageNotifications', value)}
            disabled={!localSettings.enabled}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Notificaciones de calificaciones</Text>
          <Switch
            value={localSettings.gradeNotifications}
            onValueChange={(value) => handleToggle('gradeNotifications', value)}
            disabled={!localSettings.enabled}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Notificaciones de eventos</Text>
          <Switch
            value={localSettings.eventNotifications}
            onValueChange={(value) => handleToggle('eventNotifications', value)}
            disabled={!localSettings.enabled}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⏰ Horarios de Silencio</Text>
        <Text style={styles.timeInfo}>
          Desde: {localSettings.quietHoursStart}
        </Text>
        <Text style={styles.timeInfo}>
          Hasta: {localSettings.quietHoursEnd}
        </Text>
        <Text style={styles.timeInfo}>
          Máximo por hora: {localSettings.maxNotificationsPerHour}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎯 Prioridades por Rol</Text>
        <Text style={styles.timeInfo}>
          Las notificaciones se priorizan automáticamente según el remitente
        </Text>
      </View>

      <TouchableOpacity 
        style={styles.testButton}
        onPress={handleTestNotification}
        disabled={!isReady}
      >
        <Text style={styles.testButtonText}>🧪 Probar Notificaciones</Text>
      </TouchableOpacity>

      <View style={styles.statusSection}>
        <Text style={styles.statusTitle}>Estado del Sistema</Text>
        <Text style={styles.statusText}>
          {isReady ? '✅ Listo' : '❌ No configurado'}
        </Text>
        {!isReady && (
          <Text style={styles.statusHint}>
            Verifica que los permisos estén concedidos
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
  timeInfo: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
  },
  testButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  testButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statusSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#64748b',
  },
  statusHint: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
    fontStyle: 'italic',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
});

export default NotificationSettings;