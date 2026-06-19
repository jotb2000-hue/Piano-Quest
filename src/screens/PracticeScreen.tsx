import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, Pill, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { useGameStore } from '@/store/useGameStore';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const FLOW = [
  { icon: '🔥', label: 'Warm Up' },
  { icon: '🎼', label: 'Scale' },
  { icon: '🎶', label: 'Chord' },
  { icon: '🔄', label: 'Inversion' },
  { icon: '⛪', label: 'Progression' },
  { icon: '🏆', label: 'Reward' },
];

export function PracticeScreen() {
  const navigation = useNavigation<Nav>();
  const history = useGameStore((s) => s.history);

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={colors.gold}>
          Practice
        </Txt>
        <Txt variant="title">Ready to Play?</Txt>
        <Txt variant="caption">A guided session adapts to your level and ends with a reward.</Txt>
      </View>

      <Card glow accent={colors.gold} style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <Txt variant="display">🎹</Txt>
        <Txt variant="heading" style={{ marginTop: spacing.sm }}>
          Guided Practice
        </Txt>
        <Txt variant="caption" style={{ textAlign: 'center', marginVertical: spacing.sm }}>
          Warmup → Scale → Chord → Inversion → Progression → Reward
        </Txt>
        <View style={styles.flow}>
          {FLOW.map((f) => (
            <View key={f.label} style={styles.flowItem}>
              <Txt variant="heading">{f.icon}</Txt>
              <Txt variant="overline" color={colors.slate}>
                {f.label}
              </Txt>
            </View>
          ))}
        </View>
      </Card>

      <Button label="START PRACTICE" icon="▶" large onPress={() => navigation.navigate('PracticeSession')} />

      <View style={styles.quickRow}>
        <Card
          style={styles.quick}
          accent={categoryColors.ear}
          onPress={() => navigation.navigate('Tabs', { screen: 'Ear' } as never)}
        >
          <Txt variant="heading">👂</Txt>
          <Txt variant="bodyStrong">Ear Training</Txt>
          <Txt variant="caption" color={colors.slate}>
            Mini-games
          </Txt>
        </Card>
        <Card style={styles.quick} accent={categoryColors.production} onPress={() => navigation.navigate('Producer')}>
          <Txt variant="heading">🎛️</Txt>
          <Txt variant="bodyStrong">Producer Mode</Txt>
          <Txt variant="caption" color={colors.slate}>
            Build a loop
          </Txt>
        </Card>
      </View>

      {history.length > 0 ? (
        <View style={{ gap: spacing.md }}>
          <Txt variant="overline" color={colors.slate}>
            Recent Sessions
          </Txt>
          {history.slice(0, 5).map((h, i) => (
            <Card key={i}>
              <View style={styles.histRow}>
                <View>
                  <Txt variant="bodyStrong">
                    {new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </Txt>
                  <Txt variant="caption">{h.stepsCompleted} steps completed</Txt>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Txt variant="bodyStrong" color={colors.gold}>
                    +{h.xpEarned} XP
                  </Txt>
                  {h.perfect ? <Pill label="Perfect 💎" color={colors.emerald} /> : null}
                </View>
              </View>
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md, marginTop: spacing.sm },
  flowItem: { alignItems: 'center', width: 64, gap: 2 },
  quickRow: { flexDirection: 'row', gap: spacing.md },
  quick: { flex: 1, alignItems: 'center', gap: 2 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
