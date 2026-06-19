import { ChordDefinition, NoteName, Pitch, ProgressionDefinition, ScaleDefinition } from '@/types';
import { buildPitches } from './notes';

const DEFAULT_OCTAVE = 4;

/** Major-scale semitone offsets for degrees 1..7. */
const MAJOR_DEGREE_SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export function rootPitch(key: NoteName, octave = DEFAULT_OCTAVE): Pitch {
  return { name: key, octave };
}

/** Resolve a scale in a key into concrete pitches (ascending, includes octave). */
export function scalePitches(scale: ScaleDefinition, key: NoteName, octave = DEFAULT_OCTAVE): Pitch[] {
  return buildPitches(rootPitch(key, octave), scale.intervals);
}

/** Resolve a chord in a key (root = key) into concrete pitches. */
export function chordPitches(chord: ChordDefinition, key: NoteName, octave = DEFAULT_OCTAVE): Pitch[] {
  return buildPitches(rootPitch(key, octave), chord.intervals);
}

/**
 * Apply an inversion to a set of chord pitches by moving the lowest
 * `inversion` notes up an octave.
 */
export function invert(pitches: Pitch[], inversion: number): Pitch[] {
  const result = pitches.map((p) => ({ ...p }));
  for (let i = 0; i < inversion; i++) {
    const note = result.shift();
    if (!note) break;
    result.push({ name: note.name, octave: note.octave + 1 });
  }
  return result;
}

/**
 * Resolve a progression in a key into a list of { label, pitches } chords.
 * Each step's root is the major-scale degree (with optional chromatic alter)
 * built on top of the chord's interval shape.
 */
export function progressionChords(
  progression: ProgressionDefinition,
  key: NoteName,
  chordById: Record<string, ChordDefinition>,
  octave = DEFAULT_OCTAVE,
): { label: string; pitches: Pitch[] }[] {
  const keyRoot = rootPitch(key, octave);
  return progression.steps.map((step) => {
    const degreeSemis = MAJOR_DEGREE_SEMITONES[(step.degree - 1) % 7] + (step.alter ?? 0);
    const chord = chordById[step.chordId];
    const chordRoot = { name: keyRoot.name, octave: keyRoot.octave };
    // Build chord intervals on top of the degree root.
    const intervals = chord.intervals.map((i) => i + degreeSemis);
    return { label: step.label, pitches: buildPitches(chordRoot, intervals) };
  });
}
