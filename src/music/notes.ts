import { NoteName, Pitch } from '@/types';

export const NOTE_NAMES: NoteName[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

/** Pretty display name (prefers flats for certain spellings used in music). */
const FLAT_ALIASES: Record<string, string> = {
  'C#': 'C♯',
  'D#': 'E♭',
  'F#': 'F♯',
  'G#': 'A♭',
  'A#': 'B♭',
};

export function displayNote(name: NoteName): string {
  return FLAT_ALIASES[name] ?? name;
}

/** Index 0..11 for a note name. */
export function noteIndex(name: NoteName): number {
  return NOTE_NAMES.indexOf(name);
}

/** MIDI number for a pitch. C4 = 60. */
export function midiOf(pitch: Pitch): number {
  return (pitch.octave + 1) * 12 + noteIndex(pitch.name);
}

/** Convert a MIDI number back to a Pitch. */
export function pitchOf(midi: number): Pitch {
  const index = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return { name: NOTE_NAMES[index], octave };
}

/** Equal-tempered frequency in Hz. A4 (MIDI 69) = 440 Hz. */
export function frequencyOf(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Add an interval (in semitones) to a pitch, returning a new pitch. */
export function transpose(pitch: Pitch, semitones: number): Pitch {
  return pitchOf(midiOf(pitch) + semitones);
}

/**
 * Build a list of pitches from a root pitch and a set of semitone intervals.
 */
export function buildPitches(root: Pitch, intervals: number[]): Pitch[] {
  return intervals.map((semi) => transpose(root, semi));
}

/** All 12 keys in circle-of-fifths-ish display order starting at C. */
export const ALL_KEYS: NoteName[] = NOTE_NAMES;
