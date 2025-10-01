import AsyncStorage from "@react-native-async-storage/async-storage";

// Claves para el almacenamiento
export const STORAGE_KEYS = {
  ACCESS_TOKEN: "educanexo_access_token",
  REFRESH_TOKEN: "educanexo_refresh_token",
  USER_DATA: "educanexo_user_data",
  LAST_LOGIN: "educanexo_last_login",
  APP_SETTINGS: "educanexo_app_settings",
  CACHE_PREFIX: "educanexo_cache_",
};

/**
 * Guardar datos de forma segura (sensibles como tokens)
 * Usa AsyncStorage en React Native CLI
 */
export async function setSecureItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.error(`Error guardando item seguro ${key}:`, error);
    throw new Error(`No se pudo guardar ${key} de forma segura`);
  }
}

/**
 * Obtener datos seguros
 */
export async function getSecureItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.error(`Error obteniendo item seguro ${key}:`, error);
    return null;
  }
}

/**
 * Eliminar datos seguros
 */
export async function removeSecureItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error eliminando item seguro ${key}:`, error);
  }
}

/**
 * Guardar datos no sensibles (configuraciones, cache)
 * Usa AsyncStorage
 */
export async function setItem(key: string, value: any): Promise<void> {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (error) {
    console.error(`Error guardando item ${key}:`, error);
    throw new Error(`No se pudo guardar ${key}`);
  }
}

/**
 * Obtener datos no sensibles
 */
export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error obteniendo item ${key}:`, error);
    return null;
  }
}

/**
 * Eliminar datos no sensibles
 */
export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error eliminando item ${key}:`, error);
  }
}

/**
 * Limpiar todo el almacenamiento (logout completo)
 */
export async function clearAllStorage(): Promise<void> {
  try {
    // Limpiar datos seguros
    await removeSecureItem(STORAGE_KEYS.ACCESS_TOKEN);
    await removeSecureItem(STORAGE_KEYS.REFRESH_TOKEN);

    // Limpiar datos no sensibles
    await removeItem(STORAGE_KEYS.USER_DATA);
    await removeItem(STORAGE_KEYS.LAST_LOGIN);

    // Limpiar cache
    await clearCache();

    console.log("Almacenamiento limpiado completamente");
  } catch (error) {
    console.error("Error limpiando almacenamiento:", error);
  }
}

/**
 * Guardar datos del usuario
 */
export async function setUserData(userData: any): Promise<void> {
  await setItem(STORAGE_KEYS.USER_DATA, userData);
}

/**
 * Obtener datos del usuario
 */
export async function getUserData<T>(): Promise<T | null> {
  return await getItem<T>(STORAGE_KEYS.USER_DATA);
}

/**
 * Guardar configuraciones de la app
 */
export async function setAppSettings(settings: any): Promise<void> {
  await setItem(STORAGE_KEYS.APP_SETTINGS, settings);
}

/**
 * Obtener configuraciones de la app
 */
export async function getAppSettings<T>(): Promise<T | null> {
  return await getItem<T>(STORAGE_KEYS.APP_SETTINGS);
}

/**
 * Guardar datos en cache con expiración
 */
export async function setCacheItem(
  key: string,
  value: any,
  expirationMinutes: number = 60
): Promise<void> {
  const cacheData = {
    value,
    timestamp: Date.now(),
    expiration: Date.now() + expirationMinutes * 60 * 1000,
  };

  await setItem(`${STORAGE_KEYS.CACHE_PREFIX}${key}`, cacheData);
}

/**
 * Obtener datos del cache (si no han expirado)
 */
export async function getCacheItem<T>(key: string): Promise<T | null> {
  try {
    const cacheData = await getItem<{
      value: T;
      timestamp: number;
      expiration: number;
    }>(`${STORAGE_KEYS.CACHE_PREFIX}${key}`);

    if (!cacheData) return null;

    // Verificar si ha expirado
    if (Date.now() > cacheData.expiration) {
      await removeItem(`${STORAGE_KEYS.CACHE_PREFIX}${key}`);
      return null;
    }

    return cacheData.value;
  } catch (error) {
    console.error(`Error obteniendo cache ${key}:`, error);
    return null;
  }
}

/**
 * Limpiar todo el cache
 */
export async function clearCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter((key) =>
      key.startsWith(STORAGE_KEYS.CACHE_PREFIX)
    );
    await AsyncStorage.multiRemove(cacheKeys);
    console.log(`Cache limpiado: ${cacheKeys.length} items eliminados`);
  } catch (error) {
    console.error("Error limpiando cache:", error);
  }
}

/**
 * Obtener tamaño del almacenamiento utilizado
 */
export async function getStorageSize(): Promise<{
  secure: number;
  async: number;
}> {
  try {
    const asyncKeys = await AsyncStorage.getAllKeys();
    let asyncSize = 0;

    for (const key of asyncKeys) {
      const value = await AsyncStorage.getItem(key);
      if (value) {
        asyncSize += value.length;
      }
    }

    return {
      secure: asyncSize, // En React Native CLI todo es AsyncStorage
      async: asyncSize,
    };
  } catch (error) {
    console.error("Error calculando tamaño de almacenamiento:", error);
    return { secure: 0, async: 0 };
  }
}