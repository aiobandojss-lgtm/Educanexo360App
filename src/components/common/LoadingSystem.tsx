// src/components/common/LoadingSystem.tsx
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Modal,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "react-native-linear-gradient";
import { colors } from "../../constants/theme/colors";
import { spacing } from "../../constants/theme/spacing";
import { typography } from "../../constants/theme/typography";

export interface LoadingConfig {
  id: string;
  title?: string;
  message?: string;
  progress?: number;
  cancelable?: boolean;
  onCancel?: () => void;
}

interface LoadingContextValue {
  showLoading: (config: Omit<LoadingConfig, "id">) => string;
  hideLoading: (id: string) => void;
  updateLoading: (id: string, updates: Partial<LoadingConfig>) => void;
  hideAllLoading: () => void;
  isLoading: boolean;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

export const useLoading = (): LoadingContextValue => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within LoadingProvider");
  }
  return context;
};

interface LoadingProviderProps {
  children: ReactNode;
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({
  children,
}) => {
  const [loadingStates, setLoadingStates] = useState<LoadingConfig[]>([]);

  const showLoading = (config: Omit<LoadingConfig, "id">): string => {
    const id = `loading_${Date.now()}_${Math.random()}`;
    const loadingConfig: LoadingConfig = {
      ...config,
      id,
    };

    setLoadingStates((prev) => [...prev, loadingConfig]);
    return id;
  };

  const hideLoading = (id: string) => {
    setLoadingStates((prev) => prev.filter((loading) => loading.id !== id));
  };

  const updateLoading = (id: string, updates: Partial<LoadingConfig>) => {
    setLoadingStates((prev) =>
      prev.map((loading) =>
        loading.id === id ? { ...loading, ...updates } : loading
      )
    );
  };

  const hideAllLoading = () => {
    setLoadingStates([]);
  };

  const isLoading = loadingStates.length > 0;

  const value: LoadingContextValue = {
    showLoading,
    hideLoading,
    updateLoading,
    hideAllLoading,
    isLoading,
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <LoadingOverlay loadingStates={loadingStates} onCancel={hideLoading} />
    </LoadingContext.Provider>
  );
};

interface LoadingOverlayProps {
  loadingStates: LoadingConfig[];
  onCancel: (id: string) => void;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  loadingStates,
  onCancel,
}) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  const isVisible = loadingStates.length > 0;
  const currentLoading = loadingStates[loadingStates.length - 1]; // Show the most recent loading

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 0.8,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();
    }
  }, [isVisible, fadeAnim, scaleAnim]);

  if (!isVisible || !currentLoading) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.View
          style={[styles.container, { transform: [{ scale: scaleAnim }] }]}
        >
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            style={styles.gradient}
          >
            <View style={styles.content}>
              {/* Loading Animation */}
              <View style={styles.loadingContainer}>
                {currentLoading.progress !== undefined ? (
                  <ProgressCircle progress={currentLoading.progress} />
                ) : (
                  <PulsingLoader />
                )}
              </View>

              {/* Title */}
              {currentLoading.title && (
                <Text style={styles.title}>{currentLoading.title}</Text>
              )}

              {/* Message */}
              {currentLoading.message && (
                <Text style={styles.message}>{currentLoading.message}</Text>
              )}

              {/* Progress Text */}
              {currentLoading.progress !== undefined && (
                <Text style={styles.progressText}>
                  {Math.round(currentLoading.progress * 100)}%
                </Text>
              )}

              {/* Cancel Button */}
              {currentLoading.cancelable && currentLoading.onCancel && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    currentLoading.onCancel?.();
                    onCancel(currentLoading.id);
                  }}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
              )}
            </View>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// Progress Circle Component
interface ProgressCircleProps {
  progress: number;
  size?: number;
}

const ProgressCircle: React.FC<ProgressCircleProps> = ({
  progress,
  size = 60,
}) => {
  const [progressAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [progress, progressAnim]);

  //const circumference = 2 * Math.PI * (size / 2 - 5);
  //const strokeDashoffset = progressAnim.interpolate({
  //  inputRange: [0, 1],
  //  outputRange: [circumference, 0],
  //});

  return (
    <View style={[styles.progressCircle, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.progressCircleBackground,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      />
      <View style={styles.progressRing}>
        <Text style={styles.progressPercentage}>
          {Math.round(progress * 100)}%
        </Text>
      </View>
    </View>
  );
};

// Pulsing Loader Component
const PulsingLoader: React.FC = () => {
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start(() => pulse());
    };
    pulse();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[styles.pulsingLoader, { transform: [{ scale: pulseAnim }] }]}
    >
      <ActivityIndicator size="large" color={colors.white} />
    </Animated.View>
  );
};

// Custom hook for common loading patterns
export const useCommonLoading = () => {
  const { showLoading, hideLoading, updateLoading } = useLoading();

  const showMessageSending = () => {
    return showLoading({
      title: "💬 Enviando Mensaje",
      message: "Enviando tu mensaje...",
    });
  };

  const showAnnouncementPublishing = () => {
    return showLoading({
      title: "📢 Publicando Anuncio",
      message: "Publicando tu anuncio...",
    });
  };

  const showAttendanceSaving = () => {
    return showLoading({
      title: "📊 Guardando Asistencia",
      message: "Guardando registro de asistencia...",
    });
  };

  const showFileUploading = (onCancel?: () => void) => {
    return showLoading({
      title: "📎 Subiendo Archivo",
      message: "Subiendo archivo adjunto...",
      progress: 0,
      cancelable: true,
      onCancel,
    });
  };

  const updateFileUploadProgress = (id: string, progress: number) => {
    updateLoading(id, {
      progress,
      message: `Subiendo archivo... ${Math.round(progress * 100)}%`,
    });
  };

  const showDataSyncing = () => {
    return showLoading({
      title: "🔄 Sincronizando",
      message: "Sincronizando datos...",
    });
  };

  const showAuthenticating = () => {
    return showLoading({
      title: "🔐 Autenticando",
      message: "Verificando credenciales...",
    });
  };

  return {
    showMessageSending,
    showAnnouncementPublishing,
    showAttendanceSaving,
    showFileUploading,
    updateFileUploadProgress,
    showDataSyncing,
    showAuthenticating,
    hideLoading,
  };
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    margin: spacing.xl,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  gradient: {
    padding: spacing.xl * 2,
    minWidth: 280,
    alignItems: "center",
  },
  content: {
    alignItems: "center",
  },
  loadingContainer: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
    color: colors.white,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.body1,
    color: colors.white,
    textAlign: "center",
    opacity: 0.9,
    marginBottom: spacing.md,
  },
  progressText: {
    ...typography.h4,
    color: colors.white,
    fontWeight: "600",
    marginBottom: spacing.md,
  },
  cancelButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  cancelText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: "600",
  },
  progressCircle: {
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  progressCircleBackground: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    position: "absolute",
  },
  progressRing: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
  },
  progressPercentage: {
    ...typography.body1,
    color: colors.white,
    fontWeight: "700",
  },
  pulsingLoader: {
    justifyContent: "center",
    alignItems: "center",
    width: 60,
    height: 60,
  },
});
