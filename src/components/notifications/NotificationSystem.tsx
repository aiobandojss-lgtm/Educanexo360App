// src/components/notifications/NotificationSystem.tsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

export type NotificationType = "success" | "error" | "warning" | "info";

export interface NotificationConfig {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onPress: () => void;
  };
  persistent?: boolean;
}

interface NotificationContextValue {
  showNotification: (config: Omit<NotificationConfig, "id">) => void;
  hideNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null
);

export const useNotifications = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<NotificationConfig[]>([]);

  const showNotification = (config: Omit<NotificationConfig, "id">) => {
    const id = `notification_${Date.now()}_${Math.random()}`;
    const notification: NotificationConfig = {
      ...config,
      id,
      duration: config.duration ?? 4000,
    };

    setNotifications((prev) => [notification, ...prev]);

    // Auto-hide notification if not persistent
    if (!notification.persistent && notification.duration) {
      setTimeout(() => {
        hideNotification(id);
      }, notification.duration);
    }
  };

  const hideNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const value: NotificationContextValue = {
    showNotification,
    hideNotification,
    clearAll,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationContainer
        notifications={notifications}
        onHide={hideNotification}
      />
    </NotificationContext.Provider>
  );
};

interface NotificationContainerProps {
  notifications: NotificationConfig[];
  onHide: (id: string) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({
  notifications,
  onHide,
}) => {
  if (notifications.length === 0) return null;

  return (
    <SafeAreaView style={styles.container} pointerEvents="box-none">
      <View style={styles.notificationsContainer} pointerEvents="box-none">
        {notifications.map((notification, index) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onHide={onHide}
            index={index}
          />
        ))}
      </View>
    </SafeAreaView>
  );
};

interface NotificationItemProps {
  notification: NotificationConfig;
  onHide: (id: string) => void;
  index: number;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onHide,
  index,
}) => {
  const [translateY] = useState(new Animated.Value(-100));
  const [opacity] = useState(new Animated.Value(0));
  const [scale] = useState(new Animated.Value(0.8));

  useEffect(() => {
    // Entrada con animación
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start();
  }, );

  const handleDismiss = () => {
    // Salida con animación
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 0.8,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start(() => {
      onHide(notification.id);
    });
  };

  const getNotificationStyle = (type: NotificationType) => {
    switch (type) {
      case "success":
        return {
          backgroundColor: colors.success,
          icon: "✅",
        };
      case "error":
        return {
          backgroundColor: colors.error,
          icon: "❌",
        };
      case "warning":
        return {
          backgroundColor: colors.warning,
          icon: "⚠️",
        };
      case "info":
        return {
          backgroundColor: colors.primary,
          icon: "ℹ️",
        };
      default:
        return {
          backgroundColor: colors.primary,
          icon: "ℹ️",
        };
    }
  };

  const style = getNotificationStyle(notification.type);

  return (
    <Animated.View
      style={[
        styles.notificationItem,
        {
          backgroundColor: style.backgroundColor,
          transform: [{ translateY }, { scale }],
          opacity,
          marginTop: index > 0 ? spacing.sm : 0,
        },
      ]}
    >
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={styles.notificationIcon}>{style.icon}</Text>
          <View style={styles.notificationTexts}>
            <Text style={styles.notificationTitle}>{notification.title}</Text>
            <Text style={styles.notificationMessage}>
              {notification.message}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={handleDismiss}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.dismissText}>✕</Text>
          </TouchableOpacity>
        </View>

        {notification.action && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={notification.action.onPress}
          >
            <Text style={styles.actionText}>{notification.action.label}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Progress bar para notificaciones con duración */}
      {!notification.persistent && notification.duration && (
        <NotificationProgressBar duration={notification.duration} />
      )}
    </Animated.View>
  );
};

interface NotificationProgressBarProps {
  duration: number;
}

const NotificationProgressBar: React.FC<NotificationProgressBarProps> = ({
  duration,
}) => {
  const [progress] = useState(new Animated.Value(1));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 0,
      duration,
      useNativeDriver: false,
    }).start();
  }, [duration, progress]);

  return (
    <View style={styles.progressContainer}>
      <Animated.View
        style={[
          styles.progressBar,
          {
            width: progress.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          },
        ]}
      />
    </View>
  );
};

// Hook personalizado para notificaciones comunes
export const useCommonNotifications = () => {
  const { showNotification } = useNotifications();

  const showSuccess = (title: string, message: string) => {
    showNotification({
      type: "success",
      title,
      message,
      duration: 3000,
    });
  };

  const showError = (title: string, message: string) => {
    showNotification({
      type: "error",
      title,
      message,
      duration: 5000,
    });
  };

  const showWarning = (title: string, message: string) => {
    showNotification({
      type: "warning",
      title,
      message,
      duration: 4000,
    });
  };

  const showInfo = (title: string, message: string) => {
    showNotification({
      type: "info",
      title,
      message,
      duration: 4000,
    });
  };

  const showMessageSent = () => {
    showSuccess(
      "✅ Mensaje Enviado",
      "Tu mensaje ha sido enviado exitosamente"
    );
  };

  const showAnnouncementPublished = () => {
    showSuccess(
      "📢 Anuncio Publicado",
      "Tu anuncio está visible para la audiencia seleccionada"
    );
  };

  const showAttendanceSaved = () => {
    showSuccess(
      "📊 Asistencia Guardada",
      "El registro de asistencia se ha guardado correctamente"
    );
  };

  const showConnectionError = () => {
    showError(
      "🚫 Error de Conexión",
      "Verifica tu conexión a internet e intenta nuevamente"
    );
  };

  const showValidationError = (field: string) => {
    showWarning("⚠️ Campo Requerido", `El campo ${field} es obligatorio`);
  };

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showMessageSent,
    showAnnouncementPublished,
    showAttendanceSaved,
    showConnectionError,
    showValidationError,
  };
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    pointerEvents: "box-none",
  },
  notificationsContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    pointerEvents: "box-none",
  },
  notificationItem: {
    borderRadius: 12,
    marginBottom: spacing.sm,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    overflow: "hidden",
  },
  notificationContent: {
    padding: spacing.md,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  notificationIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
    marginTop: 2,
  },
  notificationTexts: {
    flex: 1,
    marginRight: spacing.sm,
  },
  notificationTitle: {
    ...typography.body1,
    color: colors.white,
    fontWeight: "700",
    marginBottom: 2,
  },
  notificationMessage: {
    ...typography.body2,
    color: colors.white,
    opacity: 0.9,
    lineHeight: 20,
  },
  dismissButton: {
    padding: spacing.xs,
  },
  dismissText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: "600",
  },
  actionButton: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  actionText: {
    ...typography.body2,
    color: colors.white,
    fontWeight: "600",
  },
  progressContainer: {
    height: 3,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
});

