import { ScaleDefinition, ScaleType } from '@/types';

/**
 * Scale definitions. Intervals are semitones from the root across one octave
 * (and include the octave at the end for ascending runs). Fingerings are the
 * conventional right-hand fingerings (1=thumb ... 5=pinky), ascending.
 */
export const SCALES: ScaleDefinition[] = [
  {
    id: 'major',
    type: 'major',
    label: 'Major',
    intervals: [0, 2, 4, 5, 7, 9, 11, 12],
    description: 'Bright, happy, the foundation of Western music.',
    fingering: [1, 2, 3, 1, 2, 3, 4, 5],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'naturalMinor',
    type: 'naturalMinor',
    label: 'Natural Minor',
    intervals: [0, 2, 3, 5, 7, 8, 10, 12],
    description: 'The classic sad / serious sound (Aeolian mode).',
    fingering: [1, 2, 3, 1, 2, 3, 4, 5],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'harmonicMinor',
    type: 'harmonicMinor',
    label: 'Harmonic Minor',
    intervals: [0, 2, 3, 5, 7, 8, 11, 12],
    description: 'Minor with a raised 7th — exotic, dramatic pull to the root.',
    fingering: [1, 2, 3, 1, 2, 3, 4, 5],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'melodicMinor',
    type: 'melodicMinor',
    label: 'Melodic Minor',
    intervals: [0, 2, 3, 5, 7, 9, 11, 12],
    description: 'Raised 6th and 7th ascending — smooth jazz-minor color.',
    fingering: [1, 2, 3, 1, 2, 3, 4, 5],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'majorPentatonic',
    type: 'majorPentatonic',
    label: 'Major Pentatonic',
    intervals: [0, 2, 4, 7, 9, 12],
    description: 'Five notes that always sound good — gospel and country gold.',
    fingering: [1, 2, 3, 1, 2, 3],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'minorPentatonic',
    type: 'minorPentatonic',
    label: 'Minor Pentatonic',
    intervals: [0, 3, 5, 7, 10, 12],
    description: 'The go-to scale for blues, rock, and R&B licks.',
    fingering: [1, 2, 3, 1, 2, 3],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'blues',
    type: 'blues',
    label: 'Blues',
    intervals: [0, 3, 5, 6, 7, 10, 12],
    description: 'Minor pentatonic plus the soulful ♭5 "blue note".',
    fingering: [1, 2, 3, 4, 1, 2, 3],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'dorian',
    type: 'dorian',
    label: 'Dorian',
    intervals: [0, 2, 3, 5, 7, 9, 10, 12],
    description: 'Minor with a bright natural 6th — neo-soul & jazz favorite.',
    fingering: [1, 2, 3, 1, 2, 3, 4, 5],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'mixolydian',
    type: 'mixolydian',
    label: 'Mixolydian',
    intervals: [0, 2, 4, 5, 7, 9, 10, 12],
    description: 'Major with a ♭7 — dominant, funky, gospel-friendly.',
    fingering: [1, 2, 3, 1, 2, 3, 4, 5],
    category: 'scales',
    xp: 25,
  },
  {
    id: 'lydian',
    type: 'lydian',
    label: 'Lydian',
    intervals: [0, 2, 4, 6, 7, 9, 11, 12],
    description: 'Major with a ♯4 — dreamy, floating, cinematic.',
    fingering: [1, 2, 3, 4, 1, 2, 3, 4],
    category: 'scales',
    xp: 25,
  },
];

export const SCALE_BY_ID: Record<string, ScaleDefinition> = Object.fromEntries(
  SCALES.map((s) => [s.id, s]),
);

export function getScale(type: ScaleType): ScaleDefinition {
  return SCALE_BY_ID[type] ?? SCALES[0];
}
