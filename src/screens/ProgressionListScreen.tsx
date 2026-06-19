import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, ProgressRing, Screen, SkillNode, SkillTree, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { PROGRESSIONS } from '@/data/progressions';
import { ALL_KEYS } from '@/music/notes';
import { useGameStore } from '@/store/useGameStore';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProgressionListScreen() {
  const navigation = useNavigation<Nav>();
  const mastery = useGameStore((s) => s.mastery);

  const nodes: SkillNode[] = PROGRESSIONS.map((prog) => {
    const masteredKeys = ALL_KEYS.filter((k) => mastery[`prog:${prog.id}:${k}`]?.mastered).length;
    return {
      id: prog.id,
      title: `${prog.label}  ·  ${prog.numerals}`,
      subtitle: prog.description,
      progress: masteredKeys / ALL_KEYS.length,
      mastered: masteredKeys === ALL_KEYS.length,
      badge: masteredKeys > 0 ? `${masteredKeys}/${ALL_KEYS.length}` : `+${prog.xp}`,
      icon: '⛪',
      accent: categoryColors[prog.category],
    };
  });

  const mastered = nodes.filter((n) => n.mastered).length;
  const overall =
    nodes.reduce((sum, n) => sum + n.progress, 0) / Math.max(1, nodes.length);

  return (
    <Screen>
      <Card accent={categoryColors.gospel} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <ProgressRing
          size={72}
          progress={overall}
          color={categoryColors.gospel}
          centerLabel={`${Math.round(overall * 100)}`}
        />
        <View style={{ flex: 1 }}>
          <Txt variant="overline" color={categoryColors.gospel}>
            Skill Tree · Progressions
          </Txt>
          <Txt variant="heading">{mastered} / {PROGRESSIONS.length} mastered</Txt>
          <Txt variant="caption" color={colors.mist}>
            Gospel, jazz & R&B movements — including tritone subs. Learn them in every key.
          </Txt>
        </View>
      </Card>

      <SkillTree
        nodes={nodes}
        onPressNode={(node) => navigation.navigate('ProgressionDetail', { progressionId: node.id, key: 'C' })}
      />
    </Screen>
  );
}
