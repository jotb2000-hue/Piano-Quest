/**
 * Piano Quest color system.
 *
 * Primary: Black / Gold / White.
 * Accents (used sparingly for rewards, achievements, unlocks): Purple, Blue, Emerald, Orange.
 */

export const palette = {
  // Backgrounds (near-black, with subtle warmth)
  black: '#0B0B0F',
  ink: '#121218',
  surface: '#1A1A22',
  surfaceRaised: '#222230',
  surfaceHi: '#2A2A38',

  // Gold (primary brand / XP / level)
  gold: '#F5C451',
  goldBright: '#FFD970',
  goldDeep: '#C9952B',

  // Neutrals
  white: '#FFFFFF',
  cloud: '#EDEDF2',
  mist: '#B7B7C4',
  slate: '#7E7E8F',
  faint: '#4A4A58',

  // Accents
  purple: '#A26BFF',
  blue: '#4FA8FF',
  emerald: '#36D399',
  orange: '#FF8A3D',
  rose: '#FF5D73',

  // Semantic
  success: '#36D399',
  warning: '#FF8A3D',
  danger: '#FF5D73',

  // Utility
  transparent: 'transparent',
  overlay: 'rgba(7,7,11,0.72)',
} as const;

/** Category accent colors used across skill trees, quests, and badges. */
export const categoryColors = {
  scales: palette.gold,
  chords: palette.blue,
  inversions: palette.purple,
  gospel: palette.emerald,
  jazz: palette.orange,
  rnb: palette.rose,
  ear: palette.blue,
  production: palette.purple,
} as const;

export const colors = {
  ...palette,
  category: categoryColors,
} as const;

export type ColorName = keyof typeof palette;
