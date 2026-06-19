import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Pill, Screen, Txt, XPBar } from '@/components';
import { colors, spacing } from '@/theme';
import { SCALES } from '@/data/scales';
import { ALL_KEYS } from '@/music/notes';
import { useGameStore } from '@/store/useGameStore';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ScaleListScreen() {
  const navigation = useNavigation<Nav>();
  const mastery = useGameStore((s) => s.mastery);

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={colors.gold}>
          Skill Tree · Scales
        </Txt>
        <Txt variant="title">Scales</Txt>
        <Txt variant="caption">Master each scale across all 12 keys to earn the Key Master badge.</Txt>
      </View>

      {SCALES.map((scale) => {
        const masteredKeys = ALL_KEYS.filter(
          (k) => mastery[`scale:${scale.id}:${k}`]?.mastered,
        ).length;
        const progress = masteredKeys / ALL_KEYS.length;
        return (
          <Card
            key={scale.id}
            onPress={() => navigation.navigate('ScaleDetail', { scaleId: scale.id, key: 'C' })}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt variant="subheading">{scale.label}</Txt>
              <Pill label={`+${scale.xp} XP`} color={colors.gold} />
            </View>
            <Txt variant="caption" style={{ marginTop: 2 }}>
              {scale.description}
            </Txt>
            <View style={{ marginTop: spacing.md, gap: spacing.xs }}>
              <XPBar progress={progress} height={8} />
              <Txt variant="overline" color={colors.slate}>
                {masteredKeys} / {ALL_KEYS.length} keys mastered
              </Txt>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
