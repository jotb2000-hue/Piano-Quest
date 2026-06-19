import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Button, Card, KeySelector, MasteryMeter, PianoKeyboard, Pill, Screen, Txt } from '@/components';
import { colors, spacing } from '@/theme';
import { NoteName } from '@/types';
import { SCALE_BY_ID } from '@/data/scales';
import { scalePitches } from '@/music/theory';
import { displayNote, midiOf } from '@/music/notes';
import { AudioEngine } from '@/audio/AudioEngine';
import { masteryKey } from '@/store/keys';
import { useGameStore } from '@/store/useGameStore';
import { useRewards } from '@/game/useRewards';
import { RootStackParamList } from '@/navigation/types';

export function ScaleDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ScaleDetail'>>();
  const scale = SCALE_BY_ID[route.params.scaleId] ?? SCALE_BY_ID.major;
  const [key, setKey] = useState<NoteName>(route.params.key ?? 'C');
  const questId = route.params.questId;

  const { completeRep, completeQuest } = useRewards();
  const mKey = masteryKey.scale(scale.id, key);
  const mastery = useGameStore((s) => s.mastery[mKey]);
  const questDone = useGameStore((s) => (questId ? s.completedQuests.includes(questId) : false));

  const pitches = scalePitches(scale, key);
  const lowMidi = midiOf(pitches[0]);

  const playScale = () => AudioEngine.playSequence(pitches, 220, 0.5);

  const handlePractice = () => {
    void playScale();
    completeRep({
      key: mKey,
      kind: 'scalesPracticed',
      xp: scale.xp,
      label: `${displayNote(key)} ${scale.label}`,
    });
    if (questId && !questDone) {
      completeQuest(questId, scale.xp, `${displayNote(key)} ${scale.label} Scale`);
    }
  };

  return (
    <Screen>
      <View>
        <Pill label="SCALE" color={colors.gold} />
        <Txt variant="title" style={{ marginTop: spacing.sm }}>
          {displayNote(key)} {scale.label}
        </Txt>
        <Txt variant="body" style={{ marginTop: 4 }}>
          {scale.description}
        </Txt>
      </View>

      <View>
        <Txt variant="overline" color={colors.slate}>
          Choose a key
        </Txt>
        <KeySelector value={key} onChange={setKey} />
      </View>

      <Card>
        <PianoKeyboard
          startMidi={lowMidi}
          whiteCount={10}
          highlight={pitches}
          rootHighlight={[pitches[0]]}
          highlightColor={colors.gold}
        />
        <View style={styles.noteRow}>
          {pitches.map((p, i) => (
            <View key={i} style={styles.noteChip}>
              <Txt variant="caption" color={i === 0 ? colors.gold : colors.cloud}>
                {displayNote(p.name)}
              </Txt>
              <Txt variant="overline" color={colors.slate}>
                {scale.fingering[i] ?? ''}
              </Txt>
            </View>
          ))}
        </View>
        <View style={styles.buttonRow}>
          <Button label="Play Scale" icon="▶" variant="secondary" onPress={playScale} style={{ flex: 1 }} />
        </View>
      </Card>

      <Card>
        <Txt variant="overline" color={colors.slate}>
          Fingering (right hand)
        </Txt>
        <Txt variant="body" style={{ marginTop: spacing.xs }}>
          {scale.fingering.join(' – ')}  (1 = thumb, 5 = pinky)
        </Txt>
      </Card>

      <Card>
        <MasteryMeter
          progress={mastery?.progress ?? 0}
          mastered={mastery?.mastered ?? false}
          label={`${displayNote(key)} ${scale.label} Mastery`}
        />
        <Txt variant="caption" color={colors.slate} style={{ marginTop: spacing.sm }}>
          {mastery?.reps ?? 0} reps · practice 3× to master this key
        </Txt>
      </Card>

      <Button label={`Practice  ·  +${scale.xp} XP`} icon="🎹" large onPress={handlePractice} />
      {questId && !questDone ? (
        <Txt variant="caption" color={colors.gold} style={{ textAlign: 'center' }}>
          Completing this finishes today's scale quest
        </Txt>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  noteRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  noteChip: {
    alignItems: 'center',
    minWidth: 34,
    paddingVertical: 4,
    backgroundColor: colors.surfaceRaised,
    borderRadius: 8,
  },
  buttonRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
});
