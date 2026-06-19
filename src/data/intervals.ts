/** Melodic/harmonic intervals for ear training. Semitones from the lower note. */
export interface IntervalDefinition {
  id: string;
  label: string;
  short: string;
  semitones: number;
}

export const INTERVALS: IntervalDefinition[] = [
  { id: 'm2', label: 'Minor 2nd', short: '♭2', semitones: 1 },
  { id: 'M2', label: 'Major 2nd', short: '2', semitones: 2 },
  { id: 'm3', label: 'Minor 3rd', short: '♭3', semitones: 3 },
  { id: 'M3', label: 'Major 3rd', short: '3', semitones: 4 },
  { id: 'P4', label: 'Perfect 4th', short: '4', semitones: 5 },
  { id: 'TT', label: 'Tritone', short: '♭5', semitones: 6 },
  { id: 'P5', label: 'Perfect 5th', short: '5', semitones: 7 },
  { id: 'm6', label: 'Minor 6th', short: '♭6', semitones: 8 },
  { id: 'M6', label: 'Major 6th', short: '6', semitones: 9 },
  { id: 'm7', label: 'Minor 7th', short: '♭7', semitones: 10 },
  { id: 'M7', label: 'Major 7th', short: '7', semitones: 11 },
  { id: 'P8', label: 'Octave', short: '8', semitones: 12 },
];

export const INTERVAL_BY_ID: Record<string, IntervalDefinition> = Object.fromEntries(
  INTERVALS.map((i) => [i.id, i]),
);

/**
 * Bass movements for ear training. `delta` is the signed semitone motion of the
 * bass note (negative = down). These are the moves that drive gospel/jazz
 * bass lines, including the tritone leap.
 */
export interface BassMoveDefinition {
  id: string;
  label: string;
  delta: number;
}

export const BASS_MOVES: BassMoveDefinition[] = [
  { id: 'up4', label: 'Up a 4th', delta: 5 },
  { id: 'down5', label: 'Down a 5th', delta: -7 },
  { id: 'up5', label: 'Up a 5th', delta: 7 },
  { id: 'down4', label: 'Down a 4th', delta: -5 },
  { id: 'up2', label: 'Up a Whole Step', delta: 2 },
  { id: 'down2', label: 'Down a Whole Step', delta: -2 },
  { id: 'down3', label: 'Down a Minor 3rd', delta: -3 },
  { id: 'tt', label: 'Tritone Leap', delta: 6 },
];

export const BASS_MOVE_BY_ID: Record<string, BassMoveDefinition> = Object.fromEntries(
  BASS_MOVES.map((b) => [b.id, b]),
);
