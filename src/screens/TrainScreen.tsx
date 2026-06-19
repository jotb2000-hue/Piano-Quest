import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Pill, ProgressRing, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { useGameStore } from '@/store/useGameStore';
import { SCALES } from '@/data/scales';
import { CHORDS } from '@/data/chords';
import { PROGRESSIONS } from '@/data/progressions';
import { ALL_KEYS } from '@/music/notes';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Branch {
  key: string;
  title: string;
  subtitle: string;
  color: string;
  icon: string;
  total: number;
  prefix: string;
  screen: keyof RootStackParamList;
}

export function TrainScreen() {
  const navigation = useNavigation<Nav>();
  const mastery = useGameStore((s) => s.mastery);

  const branches: Branch[] = [
    {
      key: 'scales',
      title: 'Scales',
      subtitle: `${SCALES.length} scales · 12 keys`,
      color: categoryColors.scales,
      icon: '🎼',
      total: SCALES.length * ALL_KEYS.length,
      prefix: 'scale:',
      screen: 'ScaleList',
    },
    {
      key: 'chords',
      title: 'Chords',
      subtitle: `${CHORDS.length} chord types`,
      color: categoryColors.chords,
      icon: '🎶',
      total: CHORDS.length * ALL_KEYS.length,
      prefix: 'chord:',
      screen: 'ChordList',
    },
    {
      key: 'inversions',
      title: 'Inversions',
      subtitle: 'Root · 1st · 2nd · 3rd',
      color: categoryColors.inversions,
      icon: '🔄',
      total: CHORDS.length * 3,
      prefix: 'inv:',
      screen: 'ChordList',
    },
    {
      key: 'gospel',
      title: 'Gospel & Progressions',
      subtitle: `${PROGRESSIONS.length} progressions`,
      color: categoryColors.gospel,
      icon: '⛪',
      total: PROGRESSIONS.length * ALL_KEYS.length,
      prefix: 'prog:',
      screen: 'ProgressionList',
    },
    {
      key: 'production',
      title: 'Producer Mode',
      subtitle: 'Apply your skills',
      color: categoryColors.production,
      icon: '🎛️',
      total: 0,
      prefix: 'producer:',
      screen: 'Producer',
    },
  ];

  const masteredCount = (prefix: string) =>
    Object.entries(mastery).filter(([k, r]) => k.startsWith(prefix) && r.mastered).length;

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={colors.gold}>
          Skill Trees
        </Txt>
        <Txt variant="title">Train</Txt>
        <Txt variant="caption">Grow each branch from beginner to master</Txt>
      </View>

      {branches.map((b) => {
        const done = masteredCount(b.prefix);
        const progress = b.total > 0 ? done / b.total : 0;
        return (
          <Card
            key={b.key}
            accent={b.color}
            onPress={() => navigation.navigate(b.screen as any)}
          >
            <View style={styles.row}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                <Txt variant="title">{b.icon}</Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="heading">{b.title}</Txt>
                <Txt variant="caption">{b.subtitle}</Txt>
                {b.total > 0 ? (
                  <Pill
                    label={`${done} / ${b.total} mastered`}
                    color={b.color}
                  />
                ) : (
                  <Pill label="Open challenges" color={b.color} />
                )}
              </View>
              {b.total > 0 ? (
                <ProgressRing
                  size={56}
                  strokeWidth={6}
                  progress={progress}
                  color={b.color}
                  centerLabel={`${Math.round(progress * 100)}`}
                />
              ) : null}
            </View>
          </Card>
        );
      })}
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
  },
});
