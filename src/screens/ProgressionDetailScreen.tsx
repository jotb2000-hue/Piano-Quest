import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Button, Card, KeySelector, MasteryMeter, PianoKeyboard, Pill, Screen, Txt } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { NoteName, Pitch } from '@/types';
import { PROGRESSION_BY_ID } from '@/data/progressions';
import { CHORD_BY_ID } from '@/data/chords';
import { progressionChords } from '@/music/theory';
import { displayNote, midiOf } from '@/music/notes';
import { AudioEngine } from '@/audio/AudioEngine';
import { masteryKey } from '@/store/keys';
import { useGameStore } from '@/store/useGameStore';
import { useRewards } from '@/game/useRewards';
import { categoryColors } from '@/theme/colors';
import { RootStackParamList } from '@/navigation/types';

async function playProgression(chords: { pitches: Pitch[] }[]) {
  for (const chord of chords) {
    void AudioEngine.playChord(chord.pitches, { duration: 1.0, strum: 0.03 });
    await new Promise((r) => setTimeout(r, 900));
  }
}

export function ProgressionDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ProgressionDetail'>>();
  const prog = PROGRESSION_BY_ID[route.params.progressionId] ?? PROGRESSION_BY_ID['2-5-1'];
  const [key, setKey] = useState<NoteName>(route.params.key ?? 'C');
  const [activeStep, setActiveStep] = useState(0);
  const questId = route.params.questId;
  const accent = categoryColors[prog.category];

  const { completeRep, completeQuest } = useRewards();
  const mKey = masteryKey.progression(prog.id, key);
  const mastery = useGameStore((s) => s.mastery[mKey]);
  const questDone = useGameStore((s) => (questId ? s.completedQuests.includes(questId) : false));

  const chords = progressionChords(prog, key, CHORD_BY_ID);
  const current = chords[activeStep] ?? chords[0];
  const lowMidi = midiOf(current.pitches[0]) - 2;

  const handlePractice = () => {
    void playProgression(chords);
    completeRep({
      key: mKey,
      kind: 'progressionsPracticed',
      xp: prog.xp,
      label: `${prog.label} in ${displayNote(key)}`,
    });
    if (questId && !questDone) {
      completeQuest(questId, prog.xp, prog.label);
    }
  };

  return (
    <Screen>
      <View>
        <Pill label={prog.category.toUpperCase()} color={accent} />
        <Txt variant="title" style={{ marginTop: spacing.sm }}>
          {prog.label}
        </Txt>
        <Txt variant="subheading" color={accent} style={{ marginTop: 2 }}>
          {prog.numerals}
        </Txt>
        <Txt variant="body" style={{ marginTop: 4 }}>
          {prog.description}
        </Txt>
      </View>

      <KeySelector value={key} onChange={setKey} accent={accent} />

      {/* Chord steps */}
      <View style={styles.stepRow}>
        {chords.map((c, i) => {
          const active = i === activeStep;
          return (
            <Pressable
              key={i}
              onPress={() => {
                setActiveStep(i);
                void AudioEngine.playChord(c.pitches, { strum: 0.03 });
              }}
              style={[styles.step, active && { borderColor: accent, backgroundColor: 'rgba(255,255,255,0.04)' }]}
            >
              <Txt variant="bodyStrong" color={active ? accent : colors.cloud}>
                {c.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      <Card>
        <PianoKeyboard
          startMidi={lowMidi}
          whiteCount={12}
          highlight={current.pitches}
          rootHighlight={[current.pitches[0]]}
          highlightColor={accent}
        />
        <Button
          label="Play Progression"
          icon="▶"
          variant="secondary"
          onPress={() => playProgression(chords)}
          style={{ marginTop: spacing.md }}
        />
      </Card>

      <Card accent={accent}>
        <Txt variant="overline" color={accent}>
          ⛪ Church Application
        </Txt>
        <Txt variant="body" style={{ marginTop: spacing.xs }}>
          {prog.churchApplication}
        </Txt>
        <View style={{ height: spacing.md }} />
        <Txt variant="overline" color={accent}>
          🎛️ Producer Application
        </Txt>
        <Txt variant="body" style={{ marginTop: spacing.xs }}>
          {prog.producerApplication}
        </Txt>
      </Card>

      <Card>
        <MasteryMeter
          progress={mastery?.progress ?? 0}
          mastered={mastery?.mastered ?? false}
          accent={accent}
          label={`${prog.label} · ${displayNote(key)} Mastery`}
        />
      </Card>

      <Button label={`Practice  ·  +${prog.xp} XP`} icon="🎹" large onPress={handlePractice} />
      {questId && !questDone ? (
        <Txt variant="caption" color={colors.gold} style={{ textAlign: 'center' }}>
          Completing this finishes today's progression quest
        </Txt>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stepRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  step: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
});
