import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Pitch } from '@/types';
import { midiOf, pitchOf } from '@/music/notes';
import { AudioEngine } from '@/audio/AudioEngine';
import { colors } from '@/theme';

const WHITE_SET = new Set([0, 2, 4, 5, 7, 9, 11]);

/** Is a MIDI note a black (accidental) key? */
function isBlack(midi: number): boolean {
  return !WHITE_SET.has(((midi % 12) + 12) % 12);
}

interface KeyboardProps {
  /** Lowest MIDI note to show. Default C4 (60). */
  startMidi?: number;
  /** Number of white keys to render. */
  whiteCount?: number;
  /** Pitches to highlight. */
  highlight?: Pitch[];
  /** Optional secondary highlight (e.g. root note). */
  rootHighlight?: Pitch[];
  /** Color for highlighted keys. */
  highlightColor?: string;
  height?: number;
  /** Play the note + fire callback when a key is tapped. */
  onKeyPress?: (pitch: Pitch) => void;
  /** If false, taps do nothing (display-only). Default true. */
  interactive?: boolean;
}

/**
 * A responsive piano keyboard rendered with plain Views: white keys flex in a
 * row, black keys overlay between them. Tapping a key plays it and reports the
 * pitch. Highlighted notes glow in the accent color.
 */
export function PianoKeyboard({
  startMidi = 60,
  whiteCount = 10,
  highlight = [],
  rootHighlight = [],
  highlightColor = colors.gold,
  height = 150,
  onKeyPress,
  interactive = true,
}: KeyboardProps) {
  const highlightSet = useMemo(() => new Set(highlight.map(midiOf)), [highlight]);
  const rootSet = useMemo(() => new Set(rootHighlight.map(midiOf)), [rootHighlight]);

  // Collect the white keys in range, and the black keys that sit after them.
  const whiteKeys = useMemo(() => {
    const keys: number[] = [];
    let midi = startMidi;
    // Ensure we start on a white key.
    while (isBlack(midi)) midi++;
    while (keys.length < whiteCount) {
      if (!isBlack(midi)) keys.push(midi);
      midi++;
    }
    return keys;
  }, [startMidi, whiteCount]);

  const handlePress = (midi: number) => {
    if (!interactive) return;
    const pitch = pitchOf(midi);
    Haptics.selectionAsync().catch(() => undefined);
    void AudioEngine.playNote(pitch, 0.9);
    onKeyPress?.(pitch);
  };

  const whiteWidthPct = 100 / whiteCount;

  return (
    <View style={[styles.container, { height }]}>
      {/* White keys */}
      <View style={styles.whiteRow}>
        {whiteKeys.map((midi) => {
          const active = highlightSet.has(midi);
          const isRoot = rootSet.has(midi);
          return (
            <Pressable
              key={midi}
              onPress={() => handlePress(midi)}
              style={[
                styles.whiteKey,
                active && { backgroundColor: isRoot ? highlightColor : tint(highlightColor) },
              ]}
            >
              {active && (
                <View
                  style={[styles.dot, { backgroundColor: isRoot ? colors.black : highlightColor }]}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Black keys overlay */}
      <View style={styles.blackLayer} pointerEvents="box-none">
        {whiteKeys.map((midi, i) => {
          const blackMidi = midi + 1;
          // A black key exists after this white key unless next pitch class is E or B.
          const pc = ((midi % 12) + 12) % 12;
          const hasBlack = pc !== 4 && pc !== 11 && i < whiteCount - 1;
          if (!hasBlack) return null;
          const active = highlightSet.has(blackMidi);
          const isRoot = rootSet.has(blackMidi);
          return (
            <Pressable
              key={blackMidi}
              onPress={() => handlePress(blackMidi)}
              style={[
                styles.blackKey,
                {
                  left: `${whiteWidthPct * (i + 1)}%`,
                  width: `${whiteWidthPct * 0.62}%`,
                  marginLeft: `${-whiteWidthPct * 0.31}%`,
                  height: height * 0.62,
                },
                active && { backgroundColor: isRoot ? highlightColor : tint(highlightColor) },
              ]}
            >
              {active && (
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: isRoot ? colors.black : colors.black, marginTop: 'auto' },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Lighten an accent color for non-root highlighted keys. */
function tint(_color: string): string {
  return 'rgba(245,196,81,0.55)';
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surfaceHi,
  },
  whiteRow: { flex: 1, flexDirection: 'row' },
  whiteKey: {
    flex: 1,
    backgroundColor: colors.cloud,
    borderWidth: 0.5,
    borderColor: '#0B0B0F',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  blackLayer: { ...StyleSheet.absoluteFillObject },
  blackKey: {
    position: 'absolute',
    top: 0,
    backgroundColor: '#15151C',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
    zIndex: 2,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
