import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, KeySelector, MasteryMeter, PianoKeyboard, Pill, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { NoteName } from '@/types';
import { CHORD_BY_ID } from '@/data/chords';
import { chordPitches } from '@/music/theory';
import { displayNote, midiOf } from '@/music/notes';
import { AudioEngine } from '@/audio/AudioEngine';
import { masteryKey } from '@/store/keys';
import { useGameStore } from '@/store/useGameStore';
import { useRewards } from '@/game/useRewards';
import { categoryColors } from '@/theme/colors';
import { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ChordDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ChordDetail'>>();
  const navigation = useNavigation<Nav>();
  const chord = CHORD_BY_ID[route.params.chordId] ?? CHORD_BY_ID.maj;
  const [key, setKey] = useState<NoteName>(route.params.key ?? 'C');
  const questId = route.params.questId;
  const accent = categoryColors.chords;

  const { completeRep, completeQuest } = useRewards();
  const mKey = masteryKey.chord(chord.id, key);
  const mastery = useGameStore((s) => s.mastery[mKey]);
  const questDone = useGameStore((s) => (questId ? s.completedQuests.includes(questId) : false));

  const pitches = chordPitches(chord, key);
  const lowMidi = midiOf(pitches[0]);

  const playChord = () => AudioEngine.playChord(pitches, { strum: 0.04 });

  const handlePractice = () => {
    void playChord();
    completeRep({
      key: mKey,
      kind: 'chordsPracticed',
      xp: chord.xp,
      label: `${displayNote(key)} ${chord.shortLabel}`,
    });
    if (questId && !questDone) {
      completeQuest(questId, chord.xp, `${displayNote(key)} ${chord.label}`);
    }
  };

  return (
    <Screen>
      <View>
        <Pill label="CHORD" color={accent} />
        <Txt variant="title" style={{ marginTop: spacing.sm }}>
          {displayNote(key)} {chord.label}
        </Txt>
        <Txt variant="body" style={{ marginTop: 4 }}>
          {chord.description}
        </Txt>
      </View>

      <View>
        <Txt variant="overline" color={colors.slate}>
          Choose a root
        </Txt>
        <KeySelector value={key} onChange={setKey} accent={accent} />
      </View>

      <Card>
        <PianoKeyboard
          startMidi={lowMidi}
          whiteCount={10}
          highlight={pitches}
          rootHighlight={[pitches[0]]}
          highlightColor={accent}
        />
        <View style={styles.buttonRow}>
          <Button label="Play Chord" icon="▶" variant="secondary" onPress={playChord} style={{ flex: 1 }} />
          <Button
            label="Inversions"
            icon="🔄"
            variant="ghost"
            onPress={() => navigation.navigate('InversionDetail', { chordId: chord.id, key })}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      <Card accent={accent}>
        <Txt variant="overline" color={accent}>
          Where it's used
        </Txt>
        <Txt variant="body" style={{ marginTop: spacing.xs }}>
          {chord.uses}
        </Txt>
      </Card>

      <Card>
        <MasteryMeter
          progress={mastery?.progress ?? 0}
          mastered={mastery?.mastered ?? false}
          accent={accent}
          label={`${displayNote(key)} ${chord.shortLabel} Mastery`}
        />
      </Card>

      <Button label={`Practice  ·  +${chord.xp} XP`} icon="🎶" large onPress={handlePractice} />
      {questId && !questDone ? (
        <Txt variant="caption" color={colors.gold} style={{ textAlign: 'center' }}>
          Completing this finishes today's chord quest
        </Txt>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  buttonRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
});
