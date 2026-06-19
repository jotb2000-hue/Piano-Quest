import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, KeySelector, Pill, ProgressRing, Screen, Txt, XPBar, Button } from '@/components';
import { colors, spacing } from '@/theme';
import { useGameStore } from '@/store/useGameStore';
import { useLevelInfo } from '@/store/selectors';
import { generateDailyQuests } from '@/data/quests';
import { nextBoss } from '@/data/bosses';
import { categoryColors } from '@/theme/colors';
import { DailyQuest } from '@/types';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const level = useLevelInfo();
  const streak = useGameStore((s) => s.streakCount);
  const completedQuests = useGameStore((s) => s.completedQuests);
  const clearedBosses = useGameStore((s) => s.clearedBosses);

  const quests = useMemo(() => generateDailyQuests(level.level), [level.level]);
  const doneCount = quests.filter((q) => completedQuests.includes(q.id)).length;
  const allDone = doneCount === quests.length;
  const boss = nextBoss(level.level, clearedBosses);
  const focus = quests.find((q) => !completedQuests.includes(q.id)) ?? quests[0];

  return (
    <Screen>
      {/* Header: level + streak */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Txt variant="overline" color={colors.gold}>
            Piano Quest
          </Txt>
          <Txt variant="title">Today's Quest</Txt>
          <Txt variant="caption">Level up your piano skills</Txt>
        </View>
        <ProgressRing
          size={84}
          progress={level.progress}
          centerLabel={`${level.level}`}
          centerSubLabel="LVL"
        />
      </View>

      {/* Stats strip */}
      <Card style={styles.statsCard}>
        <Stat label="Level" value={`${level.level}`} sub={level.title} color={colors.gold} />
        <Divider />
        <Stat label="Streak" value={`${streak}`} sub="days 🔥" color={colors.orange} />
        <Divider />
        <Stat
          label="XP"
          value={`${level.xpIntoLevel}`}
          sub={level.xpForNext ? `/ ${level.xpForNext}` : 'MAX'}
          color={colors.emerald}
        />
      </Card>

      {/* Daily progress */}
      <Card>
        <View style={styles.spaceBetween}>
          <Txt variant="subheading">Daily Progress</Txt>
          <Txt variant="caption" color={colors.gold}>
            {doneCount}/{quests.length} quests
          </Txt>
        </View>
        <View style={{ height: spacing.sm }} />
        <XPBar progress={quests.length ? doneCount / quests.length : 0} />
        {level.nextTitle ? (
          <Txt variant="caption" style={{ marginTop: spacing.md }}>
            Next unlock:{' '}
            <Txt variant="caption" color={colors.gold}>
              {level.nextTitle}
            </Txt>
          </Txt>
        ) : null}
      </Card>

      {/* Start Practice CTA */}
      <Button
        label={allDone ? 'Free Practice Session' : 'Start Practice'}
        icon="▶"
        large
        onPress={() => navigation.navigate('PracticeSession')}
      />

      {/* Skill focus */}
      {focus ? (
        <View>
          <Txt variant="overline" color={colors.slate} style={styles.sectionLabel}>
            Current Skill Focus
          </Txt>
          <Card
            accent={categoryColors[focus.category]}
            onPress={() => navigation.navigate(focus.target.screen as any, focus.target.params as any)}
          >
            <Pill label={focus.category.toUpperCase()} color={categoryColors[focus.category]} />
            <Txt variant="heading" style={{ marginTop: spacing.sm }}>
              {focus.title}
            </Txt>
            <Txt variant="caption" style={{ marginTop: 4 }}>
              {focus.subtitle}
            </Txt>
          </Card>
        </View>
      ) : null}

      {/* Quest list */}
      <Txt variant="overline" color={colors.slate} style={styles.sectionLabel}>
        Today's Quests
      </Txt>
      {quests.map((q) => (
        <QuestRow
          key={q.id}
          quest={q}
          done={completedQuests.includes(q.id)}
          onPress={() => navigation.navigate(q.target.screen as any, q.target.params as any)}
        />
      ))}

      {/* Boss battle teaser */}
      {boss ? (
        <Card accent={colors.rose} glow onPress={() => navigation.navigate('BossBattle', { bossId: boss.id })}>
          <Pill label="BOSS BATTLE" color={colors.rose} icon="🛡️" />
          <Txt variant="heading" style={{ marginTop: spacing.sm }}>
            {boss.title}
          </Txt>
          <Txt variant="caption" style={{ marginTop: 4 }}>
            {boss.description}
          </Txt>
          <View style={styles.spaceBetween}>
            <Txt variant="caption" color={colors.rose} style={{ marginTop: spacing.sm }}>
              {level.level >= boss.level ? 'Ready to challenge' : `Unlocks at Level ${boss.level}`}
            </Txt>
            <Txt variant="caption" color={colors.gold} style={{ marginTop: spacing.sm }}>
              +{boss.xp} XP
            </Txt>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

function QuestRow({
  quest,
  done,
  onPress,
}: {
  quest: DailyQuest;
  done: boolean;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} style={done ? { opacity: 0.6 } : undefined}>
      <View style={styles.questRow}>
        <View
          style={[
            styles.questCheck,
            { borderColor: categoryColors[quest.category] },
            done && { backgroundColor: colors.emerald, borderColor: colors.emerald },
          ]}
        >
          <Txt variant="bodyStrong" color={done ? colors.black : categoryColors[quest.category]}>
            {done ? '✓' : '♪'}
          </Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="subheading">{quest.title}</Txt>
          <Txt variant="caption" numberOfLines={1}>
            {quest.subtitle}
          </Txt>
        </View>
        <Txt variant="bodyStrong" color={colors.gold}>
          +{quest.xp}
        </Txt>
      </View>
    </Card>
  );
}

function Stat({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Txt variant="overline" color={colors.slate}>
        {label}
      </Txt>
      <Txt variant="title" color={color}>
        {value}
      </Txt>
      <Txt variant="caption" numberOfLines={1}>
        {sub}
      </Txt>
    </View>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  statsCard: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)' },
  spaceBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { marginTop: spacing.sm, marginBottom: -spacing.xs },
  questRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  questCheck: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
