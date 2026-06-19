import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius } from '@/theme';

/** Animated XP / progress bar with a gold gradient fill. */
export function XPBar({
  progress,
  height = 12,
  trackColor = 'rgba(255,255,255,0.08)',
  fillColors = [colors.goldBright, colors.gold],
}: {
  progress: number;
  height?: number;
  trackColor?: string;
  fillColors?: string[];
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: Math.max(0, Math.min(1, progress)),
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [anim, progress]);

  const width = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.track, { height, borderRadius: height / 2, backgroundColor: trackColor }]}>
      <Animated.View style={[styles.fillWrap, { width, borderRadius: height / 2 }]}>
        <LinearGradient
          colors={fillColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, { borderRadius: height / 2 }]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fillWrap: { height: '100%', minWidth: 4 },
});
