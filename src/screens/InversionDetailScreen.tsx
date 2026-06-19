import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Button, Card, KeySelector, MasteryMeter, PianoKeyboard, Pill, Screen, Txt } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { NoteName } from '@/types';
import { CHORD_BY_ID } from '@/data/chords';
import { chordPitches, invert } from '@/music/theory';
import { displayNote, midiOf } from '@/music/notes';
import { AudioEngine } from '@/audio/AudioEngine';
import { masteryKey } from '@/store/keys';
import { useGameStore } from '@/store/useGameStore';
import { useRewards } from '@/game/useRewards';
import { categoryColors } from '@/theme/colors';
import { RootStackParamList } from '@/navigation/types';

const INVERSION_LABELS = ['Root', '1st', '2nd', '3rd'];
const INVERSION_XP = 50;

type Nav = RouteProp<RootStackParamList, 'InversionDetail'>;

export function InversionDetailScreen() {
  const route = useRoute<Nav>();
  const chord = CHORD_BY_ID[route.params.chordId] ?? CHORD_BY_ID.maj7;
  const [key, setKey] = useState<NoteName>(route.params.key ?? 'C');
  const [inversion, setInversion] = useState(0);
  const accent = categoryColors.inversions;
  const { completeRep } = useRewards();

  // Only as many inversions as the chord has notes - 1.
  const maxInversion = Math.min(chord.intervals.length - 1, 3);
  const base = chordPitches(chord, key);
  const pitches = invert(base, inversion);
  const lowMidi = midiOf(pitches.reduce((a, b) => (midiOf(a) < midiOf(b) ? a : b)));

  const mKey = masteryKey.inversion(chord.id, key, inversion);
  const mastery = useGameStore((s) => s.mastery[mKey]);

  const playInv = () => AudioEngine.playChord(pitches, { strum: 0.05 });

  const drill = () => {
    void playInv();
    completeRep({
      key: mKey,
      kind: 'inversionsPracticed',
      xp: INVERSION_XP,
      label: `${displayNote(key)} ${chord.shortLabel} ${INVERSION_LABELS[inversion]} inv.`,
    });
  };

  return (
    <Screen>
      <View>
        <Pill label="INVERSIONS" color={accent} />
        <Txt variant="title" style={{ marginTop: spacing.sm }}>
          {displayNote(key)} {chord.label}
        </Txt>
        <Txt variant="body" style={{ marginTop: 4 }}>
          Inversions reshape a chord by moving its lowest notes up an octave — same notes, new voicing and bass.
        </Txt>
      </View>

      <KeySelector value={key} onChange={setKey} accent={accent} />

      <View style={styles.segment}>
        {INVERSION_LABELS.slice(0, maxInversion + 1).map((label, i) => {
          const active = i === inversion;
          return (
            <Pressable
              key={label}
              onPress={() => setInversion(i)}
              style={[styles.segmentItem, active && { backgroundColor: accent }]}
            >
              <Txt variant="caption" color={active ? colors.black : colors.cloud}>
                {label}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      <Card>
        <PianoKeyboard
          startMidi={lowMidi}
          whiteCount={11}
          highlight={pitches}
          rootHighlight={[pitches[0]]}
          highlightColor={accent}
        />
        <Txt variant="caption" color={colors.slate} style={{ marginTop: spacing.md }}>
          Bass note: {displayNote(pitches[0].name)} · {INVERSION_LABELS[inversion]} inversion
        </Txt>
        <Button
          label="Play Voicing"
          icon="▶"
          variant="secondary"
          onPress={playInv}
          style={{ marginTop: spacing.md }}
        />
      </Card>

      <Card>
        <MasteryMeter
          progress={mastery?.progress ?? 0}
          mastered={mastery?.mastered ?? false}
          accent={accent}
          label={`${INVERSION_LABELS[inversion]} Inversion Mastery`}
        />
      </Card>

      <Button label={`Drill This Inversion  ·  +${INVERSION_XP} XP`} icon="🔄" large onPress={drill} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
});
