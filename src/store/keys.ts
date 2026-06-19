import { NoteName } from '@/types';

/** Stable mastery keys for trainable items. */
export const masteryKey = {
  scale: (scaleId: string, key: NoteName) => `scale:${scaleId}:${key}`,
  chord: (chordId: string, key: NoteName) => `chord:${chordId}:${key}`,
  inversion: (chordId: string, key: NoteName, inversion: number) =>
    `inv:${chordId}:${key}:${inversion}`,
  progression: (progressionId: string, key: NoteName) => `prog:${progressionId}:${key}`,
};
