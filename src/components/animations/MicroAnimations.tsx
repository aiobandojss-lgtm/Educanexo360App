// src/components/animations/MicroAnimations.tsx
import React, { useState, useEffect, ReactNode } from "react";
import {
  View,
  Animated,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  Easing,
  Dimensions,
} from "react-native";
import { colors } from "../../constants/theme/colors";

Dimensions.get("window");

// Bounce Button Animation
interface BounceButtonProps {
  children: ReactNode;
  onPress: () => void;
  style?: ViewStyle;
  bounceScale?: number;
  disabled?: boolean;
}

export const BounceButton: React.FC<BounceButtonProps> = ({
  children,
  onPress,
  style,
  bounceScale = 0.95,
  disabled = false,
}) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: bounceScale,
      useNativeDriver: true,
      tension: 300,
      friction: 10,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 300,
      friction: 10,
    }).start();
  };

  return (
    <TouchableOpacity
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      activeOpacity={1}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

// Fade In Animation
interface FadeInViewProps {
  children: ReactNode;
  duration?: number;
  delay?: number;
  style?: ViewStyle;
}

export const FadeInView: React.FC<FadeInViewProps> = ({
  children,
  duration = 500,
  delay = 0,
  style,
}) => {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration,
        useNativeDriver: true,
        easing: Easing.out(Easing.quad),
      }).start();
    }, delay);

    return () => clearTimeout(timer);
  }, [duration, delay, fadeAnim]);

  return (
    <Animated.View style={[style, { opacity: fadeAnim }]}>
      {children}
    </Animated.View>
  );
};

// Slide In Animation
interface SlideInViewProps {
  children: ReactNode;
  direction: "left" | "right" | "top" | "bottom";
  duration?: number;
  delay?: number;
  distance?: number;
  style?: ViewStyle;
}

export const SlideInView: React.FC<SlideInViewProps> = ({
  children,
  direction,
  duration = 500,
  delay = 0,
  distance = 50,
  style,
}) => {
  const [slideAnim] = useState(new Animated.Value(distance));
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.2)),
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);

    return () => clearTimeout(timer);
  }, [duration, delay, distance, slideAnim, fadeAnim]);

  const getTransform = () => {
    switch (direction) {
      case "left":
        return [
          {
            translateX: slideAnim.interpolate({
              inputRange: [0, distance],
              outputRange: [0, -distance],
            }),
          },
        ];
      case "right":
        return [{ translateX: slideAnim }];
      case "top":
        return [
          {
            translateY: slideAnim.interpolate({
              inputRange: [0, distance],
              outputRange: [0, -distance],
            }),
          },
        ];
      case "bottom":
        return [{ translateY: slideAnim }];
      default:
        return [];
    }
  };

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: fadeAnim,
          transform: getTransform(),
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

// Pulse Animation
interface PulseViewProps {
  children: ReactNode;
  duration?: number;
  minScale?: number;
  maxScale?: number;
  style?: ViewStyle;
}

export const PulseView: React.FC<PulseViewProps> = ({
  children,
  duration = 1000,
  minScale = 1,
  maxScale = 1.05,
  style,
}) => {
  const [pulseAnim] = useState(new Animated.Value(minScale));

  useEffect(() => {
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: maxScale,
          duration: duration / 2,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(pulseAnim, {
          toValue: minScale,
          duration: duration / 2,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
      ]).start(() => pulse());
    };
    pulse();
  }, [duration, minScale, maxScale, pulseAnim]);

  return (
    <Animated.View style={[style, { transform: [{ scale: pulseAnim }] }]}>
      {children}
    </Animated.View>
  );
};

// Wiggle Animation
interface WiggleViewProps {
  children: ReactNode;
  duration?: number;
  intensity?: number;
  style?: ViewStyle;
  trigger?: boolean;
}

export const WiggleView: React.FC<WiggleViewProps> = ({
  children,
  duration = 500,
  intensity = 10,
  style,
  trigger = false,
}) => {
  const [wiggleAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (trigger) {
      Animated.sequence([
        Animated.timing(wiggleAnim, {
          toValue: intensity,
          duration: duration / 8,
          useNativeDriver: true,
        }),
        Animated.timing(wiggleAnim, {
          toValue: -intensity,
          duration: duration / 4,
          useNativeDriver: true,
        }),
        Animated.timing(wiggleAnim, {
          toValue: intensity * 0.7,
          duration: duration / 4,
          useNativeDriver: true,
        }),
        Animated.timing(wiggleAnim, {
          toValue: -intensity * 0.7,
          duration: duration / 4,
          useNativeDriver: true,
        }),
        Animated.timing(wiggleAnim, {
          toValue: 0,
          duration: duration / 8,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [trigger, duration, intensity, wiggleAnim]);

  return (
    <Animated.View style={[style, { transform: [{ translateX: wiggleAnim }] }]}>
      {children}
    </Animated.View>
  );
};

// Ripple Effect
interface RippleButtonProps {
  children: ReactNode;
  onPress: () => void;
  style?: ViewStyle;
  rippleColor?: string;
  disabled?: boolean;
}

export const RippleButton: React.FC<RippleButtonProps> = ({
  children,
  onPress,
  style,
  rippleColor = colors.primary,
  disabled = false,
}) => {
  const [ripples, setRipples] = useState<
    Array<{ id: number; x: number; y: number }>
  >([]);

  const handlePress = (event: any) => {
    if (disabled) return;

    const { locationX, locationY } = event.nativeEvent;
    const id = Date.now();

    setRipples((prev) => [...prev, { id, x: locationX, y: locationY }]);

    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== id));
    }, 800);

    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.rippleContainer, style]}
      disabled={disabled}
      activeOpacity={1}
    >
      {children}
      {ripples.map((ripple) => (
        <RippleEffect
          key={ripple.id}
          x={ripple.x}
          y={ripple.y}
          color={rippleColor}
        />
      ))}
    </TouchableOpacity>
  );
};

interface RippleEffectProps {
  x: number;
  y: number;
  color: string;
}

const RippleEffect: React.FC<RippleEffectProps> = ({ x, y, color }) => {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [opacityAnim] = useState(new Animated.Value(0.7));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.quad),
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, );

  return (
    <Animated.View
      style={[
        styles.ripple,
        {
          left: x - 25,
          top: y - 25,
          backgroundColor: color,
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}
    />
  );
};

// Floating Action Button with micro-animations
interface FloatingActionButtonProps {
  onPress: () => void;
  icon: ReactNode;
  style?: ViewStyle;
  size?: number;
  color?: string;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onPress,
  icon,
  style,
  size = 56,
  color = colors.primary,
}) => {
  const [scaleAnim] = useState(new Animated.Value(1));
  const [rotateAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Subtle floating animation
    const float = () => {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.sin),
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.sin),
        }),
      ]).start(() => float());
    };
    float();
  }, );

  const handlePress = () => {
    // Quick rotation animation on press
    Animated.sequence([
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    onPress();
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  return (
    <BounceButton onPress={handlePress}>
      <Animated.View
        style={[
          styles.fab,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            transform: [{ scale: scaleAnim }, { rotate: rotation }],
          },
          style,
        ]}
      >
        {icon}
      </Animated.View>
    </BounceButton>
  );
};

// Staggered List Animation
interface StaggeredListProps {
  children: ReactNode[];
  staggerDelay?: number;
  animationType?: "fade" | "slide";
  direction?: "left" | "right" | "top" | "bottom";
}

export const StaggeredList: React.FC<StaggeredListProps> = ({
  children,
  staggerDelay = 100,
  animationType = "fade",
  direction = "bottom",
}) => {
  return (
    <>
      {children.map((child, index) => (
        <View key={index}>
          {animationType === "fade" ? (
            <FadeInView delay={index * staggerDelay}>{child}</FadeInView>
          ) : (
            <SlideInView
              direction={direction}
              delay={index * staggerDelay}
              distance={30}
            >
              {child}
            </SlideInView>
          )}
        </View>
      ))}
    </>
  );
};

// Loading Dots Animation
export const LoadingDots: React.FC = () => {
  const [dot1] = useState(new Animated.Value(0));
  const [dot2] = useState(new Animated.Value(0));
  const [dot3] = useState(new Animated.Value(0));

  useEffect(() => {
    const animate = () => {
      Animated.sequence([
        Animated.timing(dot1, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(dot2, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(dot3, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(dot1, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(dot2, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(dot3, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => animate());
    };
    animate();
  }, );

  return (
    <View style={styles.loadingDots}>
      <Animated.View style={[styles.dot, { opacity: dot1 }]} />
      <Animated.View style={[styles.dot, { opacity: dot2 }]} />
      <Animated.View style={[styles.dot, { opacity: dot3 }]} />
    </View>
  );
};

// Breathing Animation (for important notifications)
interface BreathingViewProps {
  children: ReactNode;
  duration?: number;
  minScale?: number;
  maxScale?: number;
  style?: ViewStyle;
}

export const BreathingView: React.FC<BreathingViewProps> = ({
  children,
  duration = 2000,
  minScale = 1,
  maxScale = 1.1,
  style,
}) => {
  const [breatheAnim] = useState(new Animated.Value(minScale));

  useEffect(() => {
    const breathe = () => {
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: maxScale,
          duration: duration / 2,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(breatheAnim, {
          toValue: minScale,
          duration: duration / 2,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
      ]).start(() => breathe());
    };
    breathe();
  }, [duration, minScale, maxScale, breatheAnim]);

  return (
    <Animated.View style={[style, { transform: [{ scale: breatheAnim }] }]}>
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  rippleContainer: {
    overflow: "hidden",
    position: "relative",
  },
  ripple: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  fab: {
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loadingDots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginHorizontal: 3,
  },
});
