import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, Pill, ProgressRing, Screen, Txt, XPBar } from '@/components';
import { colors, spacing } from '@/theme';
import { useGameStore } from '@/store/useGameStore';
import { useLevelInfo } from '@/store/selectors';
import { BOSSES } from '@/data/bosses';
import { ACHIEVEMENTS } from '@/data/achievements';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const level = useLevelInfo();
  const store = useGameStore();
  const masteredCount = Object.values(store.mastery).filter((m) => m.mastered).length;

  const confirmReset = () => {
    Alert.alert('Reset Progress', 'This erases all XP, levels, and achievements. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => store.resetProgress() },
    ]);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <ProgressRing
          size={110}
          progress={level.progress}
          centerLabel={`${level.level}`}
          centerSubLabel="LEVEL"
        />
        <Txt variant="title" style={{ marginTop: spacing.md }}>
          {level.title}
        </Txt>
        <Txt variant="caption">{store.totalXp} total XP earned</Txt>
        {level.xpForNext ? (
          <View style={{ width: '100%', marginTop: spacing.md, gap: spacing.xs }}>
            <XPBar progress={level.progress} />
            <Txt variant="overline" color={colors.slate} style={{ textAlign: 'center' }}>
              {level.xpIntoLevel} / {level.xpForNext} XP to Level {level.level + 1}
            </Txt>
          </View>
        ) : null}
      </View>

      <View style={styles.statGrid}>
        <StatCard label="Streak" value={`${store.streakCount}`} sub="days" color={colors.orange} />
        <StatCard label="Mastered" value={`${masteredCount}`} sub="skills" color={colors.emerald} />
        <StatCard
          label="Achievements"
          value={`${store.achievements.length}/${ACHIEVEMENTS.length}`}
          sub="unlocked"
          color={colors.gold}
        />
        <StatCard label="Sessions" value={`${store.history.length}`} sub="practiced" color={colors.blue} />
      </View>

      <Button label="View Achievements" icon="🏅" onPress={() => navigation.navigate('Achievements')} />

      {/* Boss progress */}
      <Txt variant="overline" color={colors.slate}>
        Boss Battles
      </Txt>
      {BOSSES.map((boss) => {
        const cleared = store.clearedBosses.includes(boss.id);
        const locked = level.level < boss.level;
        return (
          <Card
            key={boss.id}
            accent={cleared ? colors.emerald : locked ? undefined : colors.rose}
            onPress={() => navigation.navigate('BossBattle', { bossId: boss.id })}
          >
            <View style={styles.bossRow}>
              <Txt variant="heading">{cleared ? '🏆' : locked ? '🔒' : '🛡️'}</Txt>
              <View style={{ flex: 1 }}>
                <Txt variant="subheading">{boss.title}</Txt>
                <Txt variant="caption">{boss.subtitle}</Txt>
              </View>
              <Pill
                label={cleared ? 'Cleared' : locked ? `Lvl ${boss.level}` : 'Ready'}
                color={cleared ? colors.emerald : locked ? colors.slate : colors.rose}
              />
            </View>
          </Card>
        );
      })}

      <View style={{ height: spacing.lg }} />
      <Button label="Reset Progress" variant="ghost" onPress={confirmReset} />
      <Txt variant="overline" color={colors.faint} style={{ textAlign: 'center' }}>
        Piano Quest · Level Up Your Piano Skills
      </Txt>
    </Screen>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <Card style={styles.statCard}>
      <Txt variant="overline" color={colors.slate}>
        {label}
      </Txt>
      <Txt variant="title" color={color}>
        {value}
      </Txt>
      <Txt variant="caption">{sub}</Txt>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  statCard: { width: '47%', alignItems: 'center', gap: 2 },
  bossRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
