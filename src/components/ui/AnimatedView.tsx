import { useEffect, useState } from 'react';
import { Animated, Platform, ViewStyle, StyleProp } from 'react-native';

export function AnimatePresence({ children }: { children?: React.ReactNode; mode?: string }) {
  return <>{children}</>;
}

interface AnimatedViewProps {
  from?: any;
  animate?: any;
  transition?: any;
  exit?: any;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
  state?: any;
}

export function AnimatedView({ from, animate, transition, style, children, pointerEvents, state }: AnimatedViewProps) {
  const [animatedValues] = useState<{ [key: string]: Animated.Value }>(() => {
    const initial: { [key: string]: Animated.Value } = {};
    const targetAnimate = animate || (state && state.current);
    if (from) {
      Object.keys(from).forEach((key) => {
        initial[key] = new Animated.Value(from[key]);
      });
    }
    if (targetAnimate) {
      Object.keys(targetAnimate).forEach((key) => {
        if (!initial[key]) {
          initial[key] = new Animated.Value(from ? from[key] : targetAnimate[key]);
        }
      });
    }
    return initial;
  });

  const targetAnimate = animate || (state && state.current);
  const animateKey = JSON.stringify(targetAnimate ?? null);

  useEffect(() => {
    const parsedAnimate = animateKey ? JSON.parse(animateKey) : null;
    if (!parsedAnimate) return;

    const animations = Object.keys(parsedAnimate)
      .filter((key) => Boolean(animatedValues[key]))
      .map((key) => {

      const delay = transition?.delay || 0;
      const type = transition?.type === 'spring' ? Animated.spring : Animated.timing;

      const config: any = {
        toValue: parsedAnimate[key],
        useNativeDriver: Platform.OS !== 'web' && key !== 'width' && key !== 'height',
        delay,
      };

      if (transition?.type === 'spring') {
        config.damping = transition.damping || 10;
        config.stiffness = transition.stiffness || 100;
      } else {
        config.duration = transition?.duration || 300;
      }

      return type(animatedValues[key], config);
    });

    Animated.parallel(animations).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animateKey]);

  const animatedStyle: any = {};
  const transform: any[] = [];

  Object.keys(animatedValues).forEach((key) => {
    if (key === 'translateX' || key === 'translateY' || key === 'scale' || key === 'rotate') {
      transform.push({ [key]: animatedValues[key] });
    } else {
      animatedStyle[key] = animatedValues[key];
    }
  });

  if (transform.length > 0) {
    animatedStyle.transform = transform;
  }

  return (
    <Animated.View style={[style, animatedStyle]} pointerEvents={pointerEvents}>
      {children}
    </Animated.View>
  );
}
