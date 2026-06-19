import { ProgressionDefinition } from '@/types';

/**
 * Gospel / jazz / R&B progressions described as scale degrees + chord types,
 * resolved against any key at runtime. Degrees are 1-based major-scale degrees;
 * `alter` shifts the root chromatically (e.g. a ♭3 for a passing chord).
 */
export const PROGRESSIONS: ProgressionDefinition[] = [
  {
    id: '1-4',
    label: 'The 1-4 (Plagal)',
    numerals: 'I – IV',
    description: 'The "Amen" sound — the most fundamental church movement.',
    churchApplication: 'Hymn endings, worship pads, call-and-response.',
    producerApplication: 'Warm intros for soul and lo-fi beats.',
    category: 'gospel',
    xp: 75,
    steps: [
      { degree: 1, chordId: 'maj9', label: 'I maj9' },
      { degree: 4, chordId: 'maj9', label: 'IV maj9' },
    ],
  },
  {
    id: '2-5-1',
    label: 'The 2-5-1',
    numerals: 'ii7 – V7 – I',
    description: 'The backbone of jazz and gospel resolution.',
    churchApplication: 'Turnarounds back to the 1, song endings.',
    producerApplication: 'Sophisticated chord loops for R&B and jazz-hop.',
    category: 'gospel',
    xp: 75,
    steps: [
      { degree: 2, chordId: 'min7', label: 'ii7' },
      { degree: 5, chordId: 'dom7', label: 'V7' },
      { degree: 1, chordId: 'maj7', label: 'Imaj7' },
    ],
  },
  {
    id: '1-6-2-5',
    label: 'The 1-6-2-5',
    numerals: 'I – vi – ii – V',
    description: 'The classic doo-wop / gospel turnaround that loops forever.',
    churchApplication: 'Vamps, shout-music setups, song cycling.',
    producerApplication: 'Endless soulful loops for beats and samples.',
    category: 'gospel',
    xp: 75,
    steps: [
      { degree: 1, chordId: 'maj7', label: 'Imaj7' },
      { degree: 6, chordId: 'min7', label: 'vi7' },
      { degree: 2, chordId: 'min7', label: 'ii7' },
      { degree: 5, chordId: 'dom7', label: 'V7' },
    ],
  },
  {
    id: '7-3-6',
    label: 'The 7-3-6',
    numerals: 'iii – vi movement',
    description: 'A signature gospel movement that cascades downward.',
    churchApplication: 'Modulations, dramatic builds, preacher chords.',
    producerApplication: 'Tension-building bridges in R&B arrangements.',
    category: 'gospel',
    xp: 100,
    steps: [
      { degree: 7, chordId: 'min7b5', label: 'vii ø7' },
      { degree: 3, chordId: 'dom7', label: 'III7' },
      { degree: 6, chordId: 'min7', label: 'vi7' },
    ],
  },
  {
    id: 'walkdown',
    label: 'Gospel Walkdown',
    numerals: 'I – I/7 – vi – ...',
    description: 'A descending bassline that walks the chords down stepwise.',
    churchApplication: 'Smooth verse transitions, offering music.',
    producerApplication: 'Cinematic descending beds for ballads.',
    category: 'gospel',
    xp: 100,
    steps: [
      { degree: 1, chordId: 'maj7', label: 'Imaj7' },
      { degree: 7, alter: 0, chordId: 'min7', label: 'vii passing' },
      { degree: 6, chordId: 'min7', label: 'vi7' },
      { degree: 5, chordId: 'dom7', label: 'V7' },
    ],
  },
  {
    id: 'neosoul-loop',
    label: 'Neo-Soul Loop',
    numerals: 'Imaj9 – ii9 vamp',
    description: 'A lush two-chord vamp that defines the neo-soul sound.',
    churchApplication: 'Modern worship intros and underscores.',
    producerApplication: 'Dilla-style loops, R&B verses, beat foundations.',
    category: 'rnb',
    xp: 100,
    steps: [
      { degree: 1, chordId: 'maj9', label: 'Imaj9' },
      { degree: 2, chordId: 'min9', label: 'ii9' },
    ],
  },
];

export const PROGRESSION_BY_ID: Record<string, ProgressionDefinition> = Object.fromEntries(
  PROGRESSIONS.map((p) => [p.id, p]),
);
