import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { Txt } from './Txt';

/** Small rounded tag used for categories, XP rewards, and status. */
export function Pill({
  label,
  color = colors.gold,
  filled = false,
  icon,
}: {
  label: string;
  color?: string;
  filled?: boolean;
  icon?: string;
}) {
  return (
    <View
      style={[
        styles.pill,
        filled
          ? { backgroundColor: color }
          : { borderWidth: 1, borderColor: color, backgroundColor: 'transparent' },
      ]}
    >
      <Txt variant="caption" color={filled ? colors.black : color}>
        {icon ? `${icon} ` : ''}
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
});
