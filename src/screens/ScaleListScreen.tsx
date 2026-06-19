import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, ProgressRing, Screen, SkillNode, SkillTree, Txt } from '@/components';
import { spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { SCALES } from '@/data/scales';
import { ALL_KEYS } from '@/music/notes';
import { useGameStore } from '@/store/useGameStore';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const accent = categoryColors.scales;

export function ScaleListScreen() {
  const navigation = useNavigation<Nav>();
  const mastery = useGameStore((s) => s.mastery);

  // Compute per-scale progress; a scale node "unlocks" once the previous one
  // has progress, forming a visible path — but a scale you've already touched
  // (e.g. via a daily quest) is never shown locked.
  let prevHadProgress = true;
  const nodes: SkillNode[] = SCALES.map((scale, i) => {
    const masteredKeys = ALL_KEYS.filter((k) => mastery[`scale:${scale.id}:${k}`]?.mastered).length;
    const anyProgress = ALL_KEYS.some((k) => (mastery[`scale:${scale.id}:${k}`]?.reps ?? 0) > 0);
    const locked = i > 0 && !prevHadProgress && !anyProgress;
    prevHadProgress = anyProgress || masteredKeys > 0;
    return {
      id: scale.id,
      title: scale.label,
      subtitle: scale.description,
      progress: masteredKeys / ALL_KEYS.length,
      mastered: masteredKeys === ALL_KEYS.length,
      locked,
      badge: `${masteredKeys}/${ALL_KEYS.length}`,
      icon: '🎼',
      accent,
    };
  });

  const totalMastered = nodes.filter((n) => n.mastered).length;
  const overallPct = nodes.reduce((sum, n) => sum + n.progress, 0) / SCALES.length;

  return (
    <Screen>
      <Card accent={accent} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <ProgressRing
          size={72}
          progress={overallPct}
          color={accent}
          centerLabel={`${Math.round(overallPct * 100)}`}
        />
        <View style={{ flex: 1 }}>
          <Txt variant="overline" color={accent}>
            Skill Tree · Scales
          </Txt>
          <Txt variant="heading">{totalMastered} / {SCALES.length} scales mastered</Txt>
          <Txt variant="caption">Master a scale in all 12 keys to earn the Key Master badge.</Txt>
        </View>
      </Card>

      <SkillTree
        nodes={nodes}
        onPressNode={(node) => navigation.navigate('ScaleDetail', { scaleId: node.id, key: 'C' })}
      />
    </Screen>
  );
}
