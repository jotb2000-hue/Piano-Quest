import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { Txt } from './Txt';
import { XPBar } from './XPBar';

/** Compact mastery display: label + progress bar + mastered badge. */
export function MasteryMeter({
  progress,
  mastered,
  accent = colors.gold,
  label = 'Mastery',
}: {
  progress: number;
  mastered: boolean;
  accent?: string;
  label?: string;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Txt variant="overline" color={colors.slate}>
          {label}
        </Txt>
        <Txt variant="caption" color={mastered ? colors.emerald : accent}>
          {mastered ? '✓ Mastered' : `${Math.round(progress * 100)}%`}
        </Txt>
      </View>
      <XPBar
        progress={progress}
        height={10}
        fillColors={mastered ? [colors.emerald, colors.emerald] : [colors.goldBright, accent]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
