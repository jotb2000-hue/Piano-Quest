import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Pill, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { EarMode } from '@/game/challenges';
import { useGameStore } from '@/store/useGameStore';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const accent = categoryColors.ear;

interface ModeMeta {
  mode: EarMode;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
}

const MODES: ModeMeta[] = [
  { mode: 'chord', title: 'Identify Chords', subtitle: 'Major, minor, 7ths & more', icon: '🎶', color: categoryColors.chords },
  { mode: 'interval', title: 'Identify Intervals', subtitle: 'From minor 2nds to the tritone', icon: '📏', color: categoryColors.scales },
  { mode: 'bass', title: 'Bass Movement', subtitle: 'Hear how the bass line moves', icon: '🔊', color: categoryColors.gospel },
  { mode: 'progression', title: 'Identify Progressions', subtitle: '2-5-1, tritone subs, turnarounds', icon: '⛪', color: categoryColors.rnb },
];

export function EarTrainingScreen() {
  const navigation = useNavigation<Nav>();
  const achievements = useGameStore((s) => s.achievements);
  const goldenEars = achievements.includes('ear-opener');

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={accent}>
          Ear Training
        </Txt>
        <Txt variant="title">Train Your Ears</Txt>
        <Txt variant="caption">Pick a mode. Earn 75 XP per correct answer.</Txt>
      </View>

      {goldenEars ? (
        <Card accent={colors.gold} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Txt variant="heading">👂✨</Txt>
          <View style={{ flex: 1 }}>
            <Txt variant="subheading">Golden Ears earned</Txt>
            <Txt variant="caption">Keep your streak — go for a perfect round in every mode.</Txt>
          </View>
        </Card>
      ) : null}

      {MODES.map((m) => (
        <Card key={m.mode} accent={m.color} onPress={() => navigation.navigate('EarGame', { mode: m.mode })}>
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Txt variant="title">{m.icon}</Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt variant="heading">{m.title}</Txt>
              <Txt variant="caption">{m.subtitle}</Txt>
            </View>
            <Pill label="Play" color={m.color} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});
