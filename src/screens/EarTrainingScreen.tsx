import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button, Card, Pill, Screen, Txt, XPBar } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { CHORDS } from '@/data/chords';
import { ChordDefinition, NoteName } from '@/types';
import { ALL_KEYS, displayNote } from '@/music/notes';
import { chordPitches } from '@/music/theory';
import { AudioEngine } from '@/audio/AudioEngine';
import { useRewards } from '@/game/useRewards';

const ROUND_LENGTH = 8;
const XP_PER_CORRECT = 75;
const accent = categoryColors.ear;

// A focused pool of recognizable chord qualities for the game.
const POOL = CHORDS.filter((c) =>
  ['maj', 'min', 'dim', 'aug', 'maj7', 'min7', 'dom7', 'sus4'].includes(c.id),
);

interface Question {
  answer: ChordDefinition;
  key: NoteName;
  options: ChordDefinition[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeQuestion(): Question {
  const answer = POOL[Math.floor(Math.random() * POOL.length)];
  const key = ALL_KEYS[Math.floor(Math.random() * ALL_KEYS.length)];
  const distractors = shuffle(POOL.filter((c) => c.id !== answer.id)).slice(0, 3);
  return { answer, key, options: shuffle([answer, ...distractors]) };
}

export function EarTrainingScreen() {
  const { awardXp, unlockAchievementDirect } = useRewards();
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState<Question>(makeQuestion);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const playCurrent = useCallback(() => {
    void AudioEngine.playChord(chordPitches(question.answer, question.key), { strum: 0.03 });
  }, [question]);

  useEffect(() => {
    const t = setTimeout(playCurrent, 350);
    return () => clearTimeout(t);
  }, [playCurrent]);

  const pick = (option: ChordDefinition) => {
    if (picked) return;
    setPicked(option.id);
    const correct = option.id === question.answer.id;
    if (correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      setScore((s) => s + 1);
      awardXp(XP_PER_CORRECT, 'Correct!');
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
      void AudioEngine.playError();
    }

    setTimeout(() => {
      const nextRound = round + 1;
      if (nextRound >= ROUND_LENGTH) {
        setFinished(true);
        const finalScore = score + (correct ? 1 : 0);
        if (finalScore === ROUND_LENGTH) {
          setTimeout(() => unlockAchievementDirect('ear-opener'), 400);
        }
      } else {
        setRound(nextRound);
        setQuestion(makeQuestion());
        setPicked(null);
      }
    }, 900);
  };

  const restart = () => {
    setRound(0);
    setScore(0);
    setQuestion(makeQuestion());
    setPicked(null);
    setFinished(false);
  };

  if (finished) {
    const perfect = score === ROUND_LENGTH;
    return (
      <Screen>
        <Card glow accent={accent} style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <Txt variant="display">{perfect ? '👂✨' : '👂'}</Txt>
          <Txt variant="title" style={{ marginTop: spacing.md }}>
            {perfect ? 'Golden Ears!' : 'Round Complete'}
          </Txt>
          <Txt variant="heading" color={accent} style={{ marginTop: spacing.sm }}>
            {score} / {ROUND_LENGTH}
          </Txt>
          <Txt variant="caption" style={{ marginTop: spacing.xs }}>
            +{score * XP_PER_CORRECT} XP earned
          </Txt>
        </Card>
        <Button label="Play Again" icon="🔁" large onPress={restart} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <View>
        <Txt variant="overline" color={accent}>
          Ear Training
        </Txt>
        <Txt variant="title">Identify the Chord</Txt>
      </View>

      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt variant="caption">Question {round + 1} of {ROUND_LENGTH}</Txt>
          <Txt variant="caption" color={accent}>Score {score}</Txt>
        </View>
        <XPBar progress={round / ROUND_LENGTH} fillColors={[colors.blue, accent]} />
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <Txt variant="caption" color={colors.slate}>Listen carefully</Txt>
        <Pressable onPress={playCurrent} style={styles.playOrb}>
          <Txt variant="display">▶</Txt>
        </Pressable>
        <Txt variant="caption">Tap to replay</Txt>
      </Card>

      <View style={styles.options}>
        {question.options.map((opt) => {
          const isPicked = picked === opt.id;
          const isAnswer = opt.id === question.answer.id;
          const showState = picked !== null;
          let border: string = 'rgba(255,255,255,0.12)';
          let bg: string = colors.surface;
          if (showState && isAnswer) {
            border = colors.emerald;
            bg = 'rgba(54,211,153,0.12)';
          } else if (showState && isPicked && !isAnswer) {
            border = colors.danger;
            bg = 'rgba(255,93,115,0.12)';
          }
          return (
            <Pressable
              key={opt.id}
              onPress={() => pick(opt)}
              style={[styles.option, { borderColor: border, backgroundColor: bg }]}
            >
              <Txt variant="subheading">{opt.label}</Txt>
              <Txt variant="caption" color={colors.slate}>
                {opt.shortLabel}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  playOrb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 2,
    borderColor: accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  options: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  option: {
    width: '47%',
    borderRadius: radius.lg,
    borderWidth: 1.5,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
});
