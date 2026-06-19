import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Button, Card, Pill, Screen, Txt, XPBar } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { buildEarChallenge, Challenge, EarMode } from '@/game/challenges';
import { AudioEngine } from '@/audio/AudioEngine';
import { useRewards } from '@/game/useRewards';
import { RootStackParamList } from '@/navigation/types';

const ROUND_LENGTH = 8;
const XP_PER_CORRECT = 75;
const accent = categoryColors.ear;

const MODE_TITLE: Record<EarMode, string> = {
  chord: 'Identify the Chord',
  interval: 'Identify the Interval',
  bass: 'Bass Movement',
  progression: 'Identify the Progression',
};

export function EarGameScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'EarGame'>>();
  const navigation = useNavigation();
  const mode = route.params.mode;
  const { awardXp, unlockAchievementDirect } = useRewards();

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [challenge, setChallenge] = useState<Challenge>(() => buildEarChallenge(mode));
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const playCurrent = useCallback(() => challenge.play(), [challenge]);

  useEffect(() => {
    const t = setTimeout(playCurrent, 350);
    return () => clearTimeout(t);
  }, [playCurrent]);

  const pick = (optionId: string) => {
    if (picked) return;
    setPicked(optionId);
    const correct = optionId === challenge.answerId;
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
        const finalScore = score + (correct ? 1 : 0);
        setFinished(true);
        if (finalScore === ROUND_LENGTH) {
          setTimeout(() => unlockAchievementDirect('ear-opener'), 400);
        }
      } else {
        setRound(nextRound);
        setChallenge(buildEarChallenge(mode));
        setPicked(null);
      }
    }, 950);
  };

  const restart = () => {
    setRound(0);
    setScore(0);
    setChallenge(buildEarChallenge(mode));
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
        <Button label="Back to Modes" variant="ghost" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <View>
        <Txt variant="overline" color={accent}>
          Ear Training
        </Txt>
        <Txt variant="title">{MODE_TITLE[mode]}</Txt>
      </View>

      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt variant="caption">
            Question {round + 1} of {ROUND_LENGTH}
          </Txt>
          <Txt variant="caption" color={accent}>
            Score {score}
          </Txt>
        </View>
        <XPBar progress={round / ROUND_LENGTH} fillColors={[colors.blue, accent]} />
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <Txt variant="caption" color={colors.slate}>
          {challenge.prompt}
        </Txt>
        <Pressable onPress={playCurrent} style={styles.playOrb}>
          <Txt variant="display">▶</Txt>
        </Pressable>
        <Txt variant="caption">Tap to replay</Txt>
      </Card>

      <View style={styles.options}>
        {challenge.options.map((opt) => {
          const isPicked = picked === opt.id;
          const isAnswer = opt.id === challenge.answerId;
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
              onPress={() => pick(opt.id)}
              style={[styles.option, { borderColor: border, backgroundColor: bg }]}
            >
              <Txt variant="subheading" style={{ textAlign: 'center' }}>
                {opt.label}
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
    justifyContent: 'center',
  },
});
