import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { palette } from '@/theme';

const { width, height } = Dimensions.get('window');

const CONFETTI_COLORS = [
  palette.gold,
  palette.goldBright,
  palette.purple,
  palette.blue,
  palette.emerald,
  palette.orange,
  palette.white,
];

interface Piece {
  x: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
  rotate: number;
  drift: number;
}

/**
 * Lightweight confetti burst built on the built-in Animated API (no extra
 * deps). Renders `count` pieces that fall + drift + spin, then calls onDone.
 */
export function Confetti({
  count = 80,
  onDone,
}: {
  count?: number;
  onDone?: () => void;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: count }).map(() => ({
        x: Math.random() * width,
        size: 7 + Math.random() * 9,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        delay: Math.random() * 280,
        duration: 1500 + Math.random() * 1400,
        rotate: Math.random() * 6,
        drift: (Math.random() - 0.5) * 160,
      })),
    [count],
  );

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2600,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(() => onDone?.());
  }, [onDone, progress]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => {
        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-40, height + 40],
        });
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, p.drift],
        });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${p.rotate * 360}deg`],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.85, 1],
          outputRange: [1, 1, 0],
        });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: 0,
              width: p.size,
              height: p.size * 1.4,
              borderRadius: 2,
              backgroundColor: p.color,
              opacity,
              transform: [{ translateY }, { translateX }, { rotate }],
            }}
          />
        );
      })}
    </View>
  );
}
