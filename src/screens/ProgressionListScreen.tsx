import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Pill, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { PROGRESSIONS } from '@/data/progressions';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProgressionListScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={categoryColors.gospel}>
          Skill Tree · Gospel & Progressions
        </Txt>
        <Txt variant="title">Progressions</Txt>
        <Txt variant="caption">
          The movements that power gospel, jazz, and R&B. Learn them in every key.
        </Txt>
      </View>

      {PROGRESSIONS.map((prog) => {
        const accent = categoryColors[prog.category];
        return (
          <Card
            key={prog.id}
            accent={accent}
            onPress={() => navigation.navigate('ProgressionDetail', { progressionId: prog.id, key: 'C' })}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Pill label={prog.category.toUpperCase()} color={accent} />
              <Pill label={`+${prog.xp} XP`} color={colors.gold} />
            </View>
            <Txt variant="heading" style={{ marginTop: spacing.sm }}>
              {prog.label}
            </Txt>
            <Txt variant="subheading" color={accent}>
              {prog.numerals}
            </Txt>
            <Txt variant="caption" style={{ marginTop: 4 }}>
              {prog.description}
            </Txt>
          </Card>
        );
      })}
    </Screen>
  );
}
