import { testConnection } from '../config/api';
import { Alert } from 'react-native';

export const checkBackendConnection = async (): Promise<boolean> => {
  try {
    console.log('🧪 Verificando conexión con el backend...');
    
    const isConnected = await testConnection();
    
    if (isConnected) {
      console.log('✅ Conexión con backend exitosa');
      return true;
    } else {
      console.log('❌ Backend no responde correctamente');
      Alert.alert(
        'Error de Conexión',
        'No se puede conectar con el servidor. Verifica:\n\n' +
        '1. Que el backend esté corriendo\n' +
        '2. La IP en la configuración\n' +
        '3. Tu conexión WiFi',
        [{ text: 'OK' }]
      );
      return false;
    }
  } catch (error) {
    console.error('❌ Error verificando conexión:', error);
    Alert.alert(
      'Error de Red',
      'Error de conectividad. Verifica tu conexión a internet.',
      [{ text: 'OK' }]
    );
    return false;
  }
};