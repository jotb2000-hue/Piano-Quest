import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, shadow, spacing, typography } from '@/theme';

type Variant = 'primary' | 'secondary' | 'ghost';

/** Primary CTA button with gold gradient, haptic feedback, and press-scale. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
  large,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: string;
  disabled?: boolean;
  style?: ViewStyle;
  large?: boolean;
}) {
  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        { transform: [{ scale: pressed ? 0.97 : 1 }], opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={[colors.goldBright, colors.gold, colors.goldDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, large && styles.large, shadow.glow]}
        >
          <Label label={label} icon={icon} color={colors.black} />
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.base,
            large && styles.large,
            variant === 'secondary' ? styles.secondary : styles.ghost,
          ]}
        >
          <Label label={label} icon={icon} color={colors.white} />
        </View>
      )}
    </Pressable>
  );
}

function Label({ label, icon, color }: { label: string; icon?: string; color: string }) {
  return (
    <View style={styles.row}>
      {icon ? <Text style={[styles.icon, { color }]}>{icon}</Text> : null}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: {
    paddingVertical: spacing.lg + 2,
  },
  secondary: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: { fontSize: 18 },
  label: { ...typography.bodyStrong, fontSize: 16 },
});
