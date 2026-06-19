import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Pill, Screen, Txt } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { ACHIEVEMENTS } from '@/data/achievements';
import { AchievementTier } from '@/types';
import { useGameStore } from '@/store/useGameStore';

const TIER_COLOR: Record<AchievementTier, string> = {
  bronze: colors.orange,
  silver: colors.mist,
  gold: colors.gold,
  legendary: colors.purple,
};

export function AchievementsScreen() {
  const unlocked = useGameStore((s) => s.achievements);
  const count = unlocked.length;

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={colors.gold}>
          Collection
        </Txt>
        <Txt variant="title">Achievements</Txt>
        <Txt variant="caption">
          {count} of {ACHIEVEMENTS.length} unlocked
        </Txt>
      </View>

      <View style={styles.grid}>
        {ACHIEVEMENTS.map((a) => {
          const isUnlocked = unlocked.includes(a.id);
          const tierColor = TIER_COLOR[a.tier];
          return (
            <Card
              key={a.id}
              style={[styles.cell, !isUnlocked && styles.locked]}
              accent={isUnlocked ? tierColor : undefined}
            >
              <Txt variant="display" style={{ fontSize: 36 }}>
                {isUnlocked ? a.icon : '🔒'}
              </Txt>
              <Txt variant="bodyStrong" style={{ marginTop: spacing.xs, textAlign: 'center' }}>
                {a.title}
              </Txt>
              <Txt variant="caption" style={{ textAlign: 'center', marginTop: 2 }} numberOfLines={2}>
                {a.description}
              </Txt>
              <View style={{ marginTop: spacing.sm }}>
                <Pill label={a.tier.toUpperCase()} color={tierColor} filled={isUnlocked} />
              </View>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  cell: {
    width: '47%',
    alignItems: 'center',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
  },
  locked: { opacity: 0.5 },
});
