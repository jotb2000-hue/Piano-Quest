import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Button, Card, Pill, Screen, Txt, XPBar } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { BOSS_BY_ID } from '@/data/bosses';
import { SCALES } from '@/data/scales';
import { CHORDS } from '@/data/chords';
import { PROGRESSIONS } from '@/data/progressions';
import { CHORD_BY_ID } from '@/data/chords';
import { NoteName } from '@/types';
import { ALL_KEYS } from '@/music/notes';
import { chordPitches, invert, progressionChords, scalePitches } from '@/music/theory';
import { AudioEngine } from '@/audio/AudioEngine';
import { useGameStore } from '@/store/useGameStore';
import { useLevelInfo } from '@/store/selectors';
import { useRewards } from '@/game/useRewards';
import { RootStackParamList } from '@/navigation/types';

const MAX_LIVES = 3;

interface Challenge {
  prompt: string;
  play: () => void;
  options: { id: string; label: string }[];
  answerId: string;
}

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Build a category-appropriate "identify by ear" challenge. */
function buildChallenge(category: string): Challenge {
  const key = pick(ALL_KEYS) as NoteName;

  if (category === 'scales') {
    const answer = pick(SCALES);
    const pool = shuffle(SCALES.filter((s) => s.id !== answer.id)).slice(0, 3);
    return {
      prompt: 'Which scale is this?',
      play: () => void AudioEngine.playSequence(scalePitches(answer, key), 200, 0.45),
      options: shuffle([answer, ...pool]).map((s) => ({ id: s.id, label: s.label })),
      answerId: answer.id,
    };
  }

  if (category === 'inversions') {
    const chord = pick(CHORDS.filter((c) => c.intervals.length >= 3));
    const inversion = Math.floor(Math.random() * 3);
    const labels = ['Root Position', '1st Inversion', '2nd Inversion'];
    const pitches = invert(chordPitches(chord, key), inversion);
    return {
      prompt: 'Which inversion is this?',
      play: () => void AudioEngine.playChord(pitches, { strum: 0.05 }),
      options: labels.map((l, i) => ({ id: `${i}`, label: l })),
      answerId: `${inversion}`,
    };
  }

  if (category === 'gospel') {
    const answer = pick(PROGRESSIONS);
    const pool = shuffle(PROGRESSIONS.filter((p) => p.id !== answer.id)).slice(0, 3);
    const chords = progressionChords(answer, key, CHORD_BY_ID);
    return {
      prompt: 'Which progression is this?',
      play: async () => {
        for (const c of chords) {
          void AudioEngine.playChord(c.pitches, { duration: 0.9, strum: 0.03 });
          await new Promise((r) => setTimeout(r, 780));
        }
      },
      options: shuffle([answer, ...pool]).map((p) => ({ id: p.id, label: p.label })),
      answerId: answer.id,
    };
  }

  // default: chords
  const pool = CHORDS.filter((c) =>
    ['maj', 'min', 'dim', 'aug', 'maj7', 'min7', 'dom7', 'sus4'].includes(c.id),
  );
  const answer = pick(pool);
  const distractors = shuffle(pool.filter((c) => c.id !== answer.id)).slice(0, 3);
  return {
    prompt: 'Name this chord',
    play: () => void AudioEngine.playChord(chordPitches(answer, key), { strum: 0.03 }),
    options: shuffle([answer, ...distractors]).map((c) => ({ id: c.id, label: c.label })),
    answerId: answer.id,
  };
}

export function BossBattleScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'BossBattle'>>();
  const navigation = useNavigation();
  const boss = BOSS_BY_ID[route.params.bossId];
  const level = useLevelInfo();
  const { clearBoss } = useRewards();
  const alreadyCleared = useGameStore((s) => s.clearedBosses.includes(boss?.id ?? ''));

  const locked = !!boss && level.level < boss.level;
  const [started, setStarted] = useState(false);
  const [hits, setHits] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'win' | 'lose' | null>(null);

  const nextChallenge = useCallback(() => {
    if (!boss) return;
    const c = buildChallenge(boss.category);
    setChallenge(c);
    setPicked(null);
    setTimeout(() => c.play(), 350);
  }, [boss]);

  useEffect(() => {
    if (started && !challenge) nextChallenge();
  }, [started, challenge, nextChallenge]);

  if (!boss) {
    return (
      <Screen>
        <Txt variant="title">Unknown Battle</Txt>
        <Button label="Go Back" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const begin = () => {
    setStarted(true);
    setHits(0);
    setLives(MAX_LIVES);
    setOutcome(null);
    setChallenge(null);
  };

  const answer = (id: string) => {
    if (!challenge || picked) return;
    setPicked(id);
    const correct = id === challenge.answerId;
    if (correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      const newHits = hits + 1;
      setHits(newHits);
      void AudioEngine.playSuccess();
      setTimeout(() => {
        if (newHits >= boss.goal) {
          setOutcome('win');
          clearBoss(boss.id, boss.xp, boss.title);
        } else {
          setChallenge(null);
        }
      }, 800);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
      void AudioEngine.playError();
      const newLives = lives - 1;
      setLives(newLives);
      setTimeout(() => {
        if (newLives <= 0) setOutcome('lose');
        else setChallenge(null);
      }, 800);
    }
  };

  // --- Render states ---

  if (locked) {
    return (
      <Screen>
        <BossHeader boss={boss} />
        <Card style={{ alignItems: 'center' }}>
          <Txt variant="display">🔒</Txt>
          <Txt variant="heading" style={{ marginTop: spacing.md }}>
            Locked
          </Txt>
          <Txt variant="caption" style={{ textAlign: 'center', marginTop: spacing.xs }}>
            Reach Level {boss.level} to challenge {boss.title}. You're Level {level.level}.
          </Txt>
        </Card>
        <Button label="Keep Training" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  if (outcome === 'win' || (alreadyCleared && !started)) {
    return (
      <Screen>
        <BossHeader boss={boss} />
        <Card glow accent={colors.gold} style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <Txt variant="display">🏆</Txt>
          <Txt variant="title" style={{ marginTop: spacing.md }}>
            {outcome === 'win' ? 'Victory!' : 'Already Cleared'}
          </Txt>
          <Txt variant="caption" style={{ textAlign: 'center', marginTop: spacing.xs }}>
            {boss.title} has been defeated. The next chapter is open.
          </Txt>
          {outcome === 'win' ? (
            <Txt variant="number" style={{ marginTop: spacing.lg }}>
              +{boss.xp} XP
            </Txt>
          ) : null}
        </Card>
        {alreadyCleared ? (
          <Button label="Rematch" variant="secondary" onPress={begin} />
        ) : null}
        <Button label="Continue" large onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  if (outcome === 'lose') {
    return (
      <Screen>
        <BossHeader boss={boss} />
        <Card accent={colors.danger} style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <Txt variant="display">💥</Txt>
          <Txt variant="title" style={{ marginTop: spacing.md }}>
            Defeated...
          </Txt>
          <Txt variant="caption" style={{ textAlign: 'center', marginTop: spacing.xs }}>
            You landed {hits} of {boss.goal} hits. Train a little more and try again!
          </Txt>
        </Card>
        <Button label="Try Again" large onPress={begin} />
        <Button label="Retreat" variant="ghost" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  if (!started) {
    return (
      <Screen>
        <BossHeader boss={boss} />
        <Card accent={colors.rose}>
          <Txt variant="body">{boss.description}</Txt>
          <View style={styles.metaRow}>
            <Pill label={`${boss.goal} hits to win`} color={colors.rose} />
            <Pill label={`${MAX_LIVES} lives`} color={colors.orange} icon="❤️" />
            <Pill label={`+${boss.xp} XP`} color={colors.gold} />
          </View>
        </Card>
        <Button label="Begin Battle" icon="⚔️" large onPress={begin} />
      </Screen>
    );
  }

  // Active battle
  return (
    <Screen scroll={false}>
      <BossHeader boss={boss} />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs }}>
          <Txt variant="overline" color={colors.rose}>
            Boss HP
          </Txt>
          <Txt variant="caption">{'❤️'.repeat(lives)}{'🖤'.repeat(MAX_LIVES - lives)}</Txt>
        </View>
        <XPBar
          progress={1 - hits / boss.goal}
          fillColors={[colors.rose, colors.danger]}
          height={14}
        />
        <Txt variant="caption" color={colors.slate} style={{ marginTop: spacing.xs }}>
          {boss.goal - hits} hits remaining
        </Txt>
      </Card>

      {challenge ? (
        <>
          <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
            <Txt variant="subheading">{challenge.prompt}</Txt>
            <Pressable onPress={challenge.play} style={styles.playOrb}>
              <Txt variant="display">▶</Txt>
            </Pressable>
            <Txt variant="caption">Tap to replay</Txt>
          </Card>

          <View style={styles.options}>
            {challenge.options.map((opt) => {
              const isPicked = picked === opt.id;
              const isAnswer = opt.id === challenge.answerId;
              const show = picked !== null;
              let border: string = 'rgba(255,255,255,0.12)';
              let bg: string = colors.surface;
              if (show && isAnswer) {
                border = colors.emerald;
                bg = 'rgba(54,211,153,0.12)';
              } else if (show && isPicked && !isAnswer) {
                border = colors.danger;
                bg = 'rgba(255,93,115,0.12)';
              }
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => answer(opt.id)}
                  style={[styles.option, { borderColor: border, backgroundColor: bg }]}
                >
                  <Txt variant="bodyStrong">{opt.label}</Txt>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function BossHeader({ boss }: { boss: { title: string; subtitle: string } }) {
  return (
    <View>
      <Txt variant="overline" color={colors.rose}>
        {boss.subtitle} · Boss Battle
      </Txt>
      <Txt variant="title">🛡️ {boss.title}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  playOrb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 2,
    borderColor: colors.rose,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  option: {
    width: '47%',
    borderRadius: radius.lg,
    borderWidth: 1.5,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
});
