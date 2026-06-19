import { TextStyle } from 'react-native';
import { palette } from './colors';

/**
 * Typography scale. Uses the platform system font for a native iOS feel.
 * Weights are tuned for a confident, game-like hierarchy.
 */
export const typography = {
  display: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 0.2,
    color: palette.white,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.2,
    color: palette.white,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: palette.white,
  },
  subheading: {
    fontSize: 17,
    fontWeight: '700',
    color: palette.white,
  },
  body: {
    fontSize: 15,
    fontWeight: '500',
    color: palette.cloud,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: '700',
    color: palette.white,
  },
  caption: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.mist,
  },
  overline: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: palette.slate,
  },
  number: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: palette.gold,
  },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
