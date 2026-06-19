import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button, Card, KeySelector, Pill, Screen, Txt } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { categoryColors } from '@/theme/colors';
import { CHORDS } from '@/data/chords';
import { NoteName, Pitch } from '@/types';
import { ALL_KEYS, displayNote } from '@/music/notes';
import { chordPitches } from '@/music/theory';
import { MAJOR_DEGREE_NAMES, degreePitchRoot } from '@/music/degrees';
import { AudioEngine } from '@/audio/AudioEngine';
import { useRewards } from '@/game/useRewards';

const accent = categoryColors.production;
const LOOP_XP = 100;

const CHALLENGES = [
  { id: 'rnb', title: 'R&B Loop', hint: 'Try Imaj7 → vi7 → ii7 → V7', emoji: '💜' },
  { id: 'gospel', title: 'Gospel Vamp', hint: 'Stack maj9 and min9 chords', emoji: '⛪' },
  { id: 'neosoul', title: 'Neo-Soul Bed', hint: 'Lush 9ths, smooth movement', emoji: '🎛️' },
];

// Palette: degree + chord type pairs that sound good together.
const PALETTE: { degree: number; chordId: string; label: string }[] = [
  { degree: 1, chordId: 'maj9', label: 'Imaj9' },
  { degree: 2, chordId: 'min9', label: 'ii9' },
  { degree: 3, chordId: 'min7', label: 'iii7' },
  { degree: 4, chordId: 'maj7', label: 'IVmaj7' },
  { degree: 5, chordId: 'dom9', label: 'V9' },
  { degree: 6, chordId: 'min7', label: 'vi7' },
  { degree: 4, chordId: 'min7', label: 'iv7' },
  { degree: 5, chordId: 'dom13', label: 'V13' },
];

interface Slot {
  degree: number;
  chordId: string;
  label: string;
}

export function ProducerScreen() {
  const { awardXp, unlockAchievementDirect } = useRewards();
  const [key, setKey] = useState<NoteName>('C');
  const [loop, setLoop] = useState<Slot[]>([]);

  const chordFor = (slot: Slot): Pitch[] => {
    const chord = CHORDS.find((c) => c.id === slot.chordId)!;
    const root = degreePitchRoot(key, slot.degree);
    return chordPitches({ ...chord, intervals: chord.intervals }, root.name, root.octave);
  };

  const addSlot = (item: (typeof PALETTE)[number]) => {
    if (loop.length >= 4) return;
    Haptics.selectionAsync().catch(() => undefined);
    const slot = { ...item };
    setLoop((l) => [...l, slot]);
    void AudioEngine.playChord(chordFor(slot), { strum: 0.03 });
  };

  const playLoop = async () => {
    for (const slot of loop) {
      void AudioEngine.playChord(chordFor(slot), { duration: 1.0, strum: 0.03 });
      await new Promise((r) => setTimeout(r, 850));
    }
  };

  const saveConcept = () => {
    awardXp(LOOP_XP, 'Beat concept saved!');
    setTimeout(() => unlockAchievementDirect('producer-pianist'), 300);
  };

  return (
    <Screen>
      <View>
        <Txt variant="overline" color={accent}>
          Producer Mode
        </Txt>
        <Txt variant="title">Build a Chord Loop</Txt>
        <Txt variant="caption">Apply your harmony to real productions. Tap chords to build a 4-bar loop.</Txt>
      </View>

      <View style={styles.challengeRow}>
        {CHALLENGES.map((c) => (
          <Card key={c.id} style={styles.challengeCard}>
            <Txt variant="heading">{c.emoji}</Txt>
            <Txt variant="bodyStrong">{c.title}</Txt>
            <Txt variant="caption" color={colors.slate}>
              {c.hint}
            </Txt>
          </Card>
        ))}
      </View>

      <View>
        <Txt variant="overline" color={colors.slate}>
          Key
        </Txt>
        <KeySelector value={key} onChange={setKey} accent={accent} />
      </View>

      {/* Loop slots */}
      <Card>
        <Txt variant="overline" color={accent}>
          Your Loop ({loop.length}/4)
        </Txt>
        <View style={styles.slots}>
          {[0, 1, 2, 3].map((i) => {
            const slot = loop[i];
            return (
              <View key={i} style={[styles.slot, slot && { borderColor: accent }]}>
                {slot ? (
                  <Txt variant="bodyStrong" color={accent}>
                    {slot.label}
                  </Txt>
                ) : (
                  <Txt variant="caption" color={colors.faint}>
                    {i + 1}
                  </Txt>
                )}
              </View>
            );
          })}
        </View>
        <View style={styles.actionRow}>
          <Button
            label="Play Loop"
            icon="▶"
            variant="secondary"
            onPress={playLoop}
            disabled={loop.length === 0}
            style={{ flex: 1 }}
          />
          <Button
            label="Clear"
            variant="ghost"
            onPress={() => setLoop([])}
            disabled={loop.length === 0}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      {/* Palette */}
      <Txt variant="overline" color={colors.slate}>
        Chord Palette ({displayNote(key)})
      </Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.palette}>
        {PALETTE.map((item, idx) => (
          <Pressable
            key={idx}
            onPress={() => addSlot(item)}
            style={({ pressed }) => [styles.paletteChip, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Txt variant="bodyStrong" color={colors.cloud}>
              {item.label}
            </Txt>
            <Txt variant="overline" color={colors.slate}>
              {MAJOR_DEGREE_NAMES[item.degree - 1]}
            </Txt>
          </Pressable>
        ))}
      </ScrollView>

      <Button
        label={`Save Beat Concept  ·  +${LOOP_XP} XP`}
        icon="🎛️"
        large
        onPress={saveConcept}
        disabled={loop.length < 2}
      />
      {loop.length < 2 ? (
        <Txt variant="caption" color={colors.slate} style={{ textAlign: 'center' }}>
          Add at least 2 chords to save your concept
        </Txt>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  challengeRow: { flexDirection: 'row', gap: spacing.sm },
  challengeCard: { flex: 1, padding: spacing.md, gap: 2 },
  slots: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  slot: {
    flex: 1,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  palette: { gap: spacing.sm, paddingVertical: spacing.xs },
  paletteChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    gap: 2,
  },
});
