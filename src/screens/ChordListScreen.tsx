import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Pill, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { CHORDS } from '@/data/chords';
import { ChordDefinition } from '@/types';
import { useGameStore } from '@/store/useGameStore';
import { ALL_KEYS } from '@/music/notes';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const GROUPS: { title: string; filter: (c: ChordDefinition) => boolean }[] = [
  { title: 'Triads & Suspensions', filter: (c) => c.intervals.length === 3 },
  { title: '7th Chords', filter: (c) => c.intervals.length === 4 && c.id.includes('7') },
  { title: 'Extensions & Color', filter: () => true },
];

export function ChordListScreen() {
  const navigation = useNavigation<Nav>();
  const mastery = useGameStore((s) => s.mastery);
  const accent = categoryColors.chords;

  // Assign each chord to the first matching group so none are dropped.
  const seen = new Set<string>();
  const grouped = GROUPS.map((g) => {
    const items = CHORDS.filter((c) => !seen.has(c.id) && g.filter(c));
    items.forEach((c) => seen.add(c.id));
    return { title: g.title, items };
  });
  const leftovers = CHORDS.filter((c) => !seen.has(c.id));
  if (leftovers.length) grouped.push({ title: 'More', items: leftovers });

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={accent}>
          Skill Tree · Chords
        </Txt>
        <Txt variant="title">Chords</Txt>
        <Txt variant="caption">Tap any chord to play it, see its voicing, and drill inversions.</Txt>
      </View>

      {grouped
        .filter((g) => g.items.length > 0)
        .map((group) => (
          <View key={group.title} style={{ gap: spacing.md }}>
            <Txt variant="overline" color={colors.slate}>
              {group.title}
            </Txt>
            {group.items.map((chord) => {
              const masteredKeys = ALL_KEYS.filter(
                (k) => mastery[`chord:${chord.id}:${k}`]?.mastered,
              ).length;
              return (
                <Card
                  key={chord.id}
                  onPress={() => navigation.navigate('ChordDetail', { chordId: chord.id, key: 'C' })}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                    <View style={{ flex: 1 }}>
                      <Txt variant="subheading">{chord.label}</Txt>
                      <Txt variant="caption" numberOfLines={1}>
                        {chord.description}
                      </Txt>
                    </View>
                    {masteredKeys > 0 ? (
                      <Pill label={`${masteredKeys} keys`} color={colors.emerald} />
                    ) : (
                      <Pill label={`+${chord.xp}`} color={accent} />
                    )}
                  </View>
                </Card>
              );
            })}
          </View>
        ))}
    </Screen>
  );
}
