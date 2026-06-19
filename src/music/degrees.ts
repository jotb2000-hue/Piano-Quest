import { NoteName, Pitch } from '@/types';
import { rootPitch } from './theory';
import { transpose } from './notes';

export const MAJOR_DEGREE_NAMES = ['1', '2', '3', '4', '5', '6', '7'];

const MAJOR_DEGREE_SEMITONES = [0, 2, 4, 5, 7, 9, 11];

/** The root pitch of a major-scale degree (1-7) within a key. */
export function degreePitchRoot(key: NoteName, degree: number, octave = 4): Pitch {
  const semis = MAJOR_DEGREE_SEMITONES[(degree - 1) % 7];
  return transpose(rootPitch(key, octave), semis);
}
