import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, PianoKeyboard, Pill, Screen, Txt, XPBar } from '@/components';
import { colors, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { NoteName, Pitch } from '@/types';
import { SCALES } from '@/data/scales';
import { CHORDS } from '@/data/chords';
import { PROGRESSIONS } from '@/data/progressions';
import { ALL_KEYS, displayNote, midiOf } from '@/music/notes';
import { chordPitches, invert, progressionChords, scalePitches } from '@/music/theory';
import { CHORD_BY_ID } from '@/data/chords';
import { AudioEngine } from '@/audio/AudioEngine';
import { masteryKey } from '@/store/keys';
import { useGameStore } from '@/store/useGameStore';
import { useLevelInfo } from '@/store/selectors';
import { useRewards } from '@/game/useRewards';

type StepKind = 'warmup' | 'scale' | 'chord' | 'inversion' | 'progression';

interface SessionStep {
  kind: StepKind;
  category: keyof typeof categoryColors;
  title: string;
  subtitle: string;
  xp: number;
  pitches: Pitch[];
  /** Multiple chords for progression playback. */
  chords?: Pitch[][];
  masteryKey?: string;
  repKind?: 'scalesPracticed' | 'chordsPracticed' | 'inversionsPracticed' | 'progressionsPracticed';
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildSession(level: number): SessionStep[] {
  const key = pick(ALL_KEYS) as NoteName;
  const scale = pick(SCALES);
  const chord = pick(level >= 5 ? CHORDS.filter((c) => c.intervals.length >= 4) : CHORDS);
  const invChord = pick(CHORDS.filter((c) => c.intervals.length >= 3));
  const invKey = pick(ALL_KEYS) as NoteName;
  const inversion = 1 + Math.floor(Math.random() * 2);
  const prog = pick(PROGRESSIONS);
  const progKey = pick(ALL_KEYS) as NoteName;

  const warmupPitches = scalePitches(SCALES[0], key);
  const scalePs = scalePitches(scale, key);
  const chordPs = chordPitches(chord, key);
  const invBase = chordPitches(invChord, invKey);
  const invPs = invert(invBase, inversion);
  const progCs = progressionChords(prog, progKey, CHORD_BY_ID);

  return [
    {
      kind: 'warmup',
      category: 'scales',
      title: 'Warm Up',
      subtitle: `Loosen up with the ${displayNote(key)} Major scale`,
      xp: 10,
      pitches: warmupPitches,
    },
    {
      kind: 'scale',
      category: 'scales',
      title: `${displayNote(key)} ${scale.label} Scale`,
      subtitle: scale.description,
      xp: scale.xp,
      pitches: scalePs,
      masteryKey: masteryKey.scale(scale.id, key),
      repKind: 'scalesPracticed',
    },
    {
      kind: 'chord',
      category: 'chords',
      title: `${displayNote(key)} ${chord.label}`,
      subtitle: chord.uses,
      xp: chord.xp,
      pitches: chordPs,
      masteryKey: masteryKey.chord(chord.id, key),
      repKind: 'chordsPracticed',
    },
    {
      kind: 'inversion',
      category: 'inversions',
      title: `${displayNote(invKey)} ${invChord.shortLabel} · Inversion ${inversion}`,
      subtitle: 'Same notes, fresh voicing and bass',
      xp: 50,
      pitches: invPs,
      masteryKey: masteryKey.inversion(invChord.id, invKey, inversion),
      repKind: 'inversionsPracticed',
    },
    {
      kind: 'progression',
      category: prog.category as keyof typeof categoryColors,
      title: prog.label,
      subtitle: `${prog.numerals} in ${displayNote(progKey)}`,
      xp: prog.xp,
      pitches: progCs[0].pitches,
      chords: progCs.map((c) => c.pitches),
      masteryKey: masteryKey.progression(prog.id, progKey),
      repKind: 'progressionsPracticed',
    },
  ];
}

export function PracticeSessionScreen() {
  const navigation = useNavigation();
  const level = useLevelInfo();
  const { awardXp } = useRewards();
  const steps = useMemo(() => buildSession(level.level), [level.level]);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [earned, setEarned] = useState(0);

  const step = steps[index];
  const accent = categoryColors[step?.category ?? 'scales'];
  const lowMidi = step ? midiOf(step.pitches.reduce((a, b) => (midiOf(a) < midiOf(b) ? a : b))) : 60;

  const play = () => {
    if (!step) return;
    if (step.kind === 'scale' || step.kind === 'warmup') {
      void AudioEngine.playSequence(step.pitches, 220, 0.5);
    } else if (step.chords) {
      void playChords(step.chords);
    } else {
      void AudioEngine.playChord(step.pitches, { strum: 0.04 });
    }
  };

  const next = () => {
    if (!step) return;
    // Count the rep + accumulate XP quietly; celebrate at the end.
    const store = useGameStore.getState();
    if (step.masteryKey && step.repKind) {
      store.recordRep(step.masteryKey, step.repKind);
    }
    setEarned((e) => e + step.xp);

    if (index + 1 >= steps.length) {
      finishSession(earned + step.xp);
    } else {
      setIndex(index + 1);
    }
  };

  const finishSession = (totalXp: number) => {
    const store = useGameStore.getState();
    store.touchStreak();
    const perfect = true; // completed every step in the guided flow
    const bonus = perfect ? 250 : 0;
    store.recordSession({
      date: Date.now(),
      xpEarned: totalXp + bonus,
      stepsCompleted: steps.length,
      perfect,
    });
    setEarned(totalXp + bonus);
    setDone(true);
    // Award all session XP at once with the celebration + level-up handling.
    awardXp(totalXp + bonus, 'Perfect Session!');
  };

  if (done) {
    return (
      <Screen>
        <Card glow accent={colors.gold} style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <Txt variant="display">🏆</Txt>
          <Txt variant="title" style={{ marginTop: spacing.md }}>
            Perfect Practice!
          </Txt>
          <Txt variant="caption" style={{ marginTop: spacing.xs }}>
            You completed all {steps.length} steps
          </Txt>
          <Txt variant="number" style={{ marginTop: spacing.lg }}>
            +{earned} XP
          </Txt>
          <Pill label="+250 Perfect Bonus" color={colors.emerald} icon="💎" />
        </Card>
        <Button label="Back to Today's Quest" large onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  if (!step) return null;

  return (
    <Screen scroll={false}>
      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt variant="overline" color={accent}>
            Step {index + 1} of {steps.length}
          </Txt>
          <Txt variant="caption" color={colors.gold}>
            {earned} XP this session
          </Txt>
        </View>
        <XPBar progress={index / steps.length} fillColors={[colors.goldBright, accent]} />
      </View>

      <Card accent={accent} style={{ flex: 1 }}>
        <Pill label={step.kind.toUpperCase()} color={accent} />
        <Txt variant="title" style={{ marginTop: spacing.sm }}>
          {step.title}
        </Txt>
        <Txt variant="body" style={{ marginTop: 4 }}>
          {step.subtitle}
        </Txt>

        <View style={{ marginTop: spacing.xl }}>
          <PianoKeyboard
            startMidi={lowMidi}
            whiteCount={12}
            highlight={step.pitches}
            rootHighlight={[step.pitches[0]]}
            highlightColor={accent}
          />
        </View>

        <Button
          label="Play"
          icon="▶"
          variant="secondary"
          onPress={play}
          style={{ marginTop: spacing.xl }}
        />
        <View style={{ flex: 1 }} />
        <Pill label={`+${step.xp} XP`} color={colors.gold} />
      </Card>

      <Button
        label={index + 1 >= steps.length ? 'Finish Session' : 'Next Step'}
        icon={index + 1 >= steps.length ? '🏁' : '→'}
        large
        onPress={next}
      />
    </Screen>
  );
}

async function playChords(chords: Pitch[][]) {
  for (const c of chords) {
    void AudioEngine.playChord(c, { duration: 1.0, strum: 0.03 });
    await new Promise((r) => setTimeout(r, 850));
  }
}
