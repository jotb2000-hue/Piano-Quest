import { BossBattleDefinition } from '@/types';

/**
 * Boss Battles gate progression every few levels. Passing unlocks the next
 * "chapter" of the journey. Each boss is a focused challenge with a rep goal.
 */
export const BOSSES: BossBattleDefinition[] = [
  {
    id: 'boss-scales',
    level: 3,
    title: 'The Scale Keeper',
    subtitle: 'Chapter 1 Gate',
    description: 'Identify the correct scale starting note by ear and sight, 8 times.',
    goal: 8,
    xp: 300,
    category: 'scales',
  },
  {
    id: 'boss-chords',
    level: 6,
    title: 'The Chord Golem',
    subtitle: 'Chapter 2 Gate',
    description: 'Name 10 chords by ear to shatter the Golem.',
    goal: 10,
    xp: 400,
    category: 'chords',
  },
  {
    id: 'boss-inversions',
    level: 9,
    title: 'The Inversion Phantom',
    subtitle: 'Chapter 3 Gate',
    description: 'Complete 10 inversion drills to banish the Phantom.',
    goal: 10,
    xp: 500,
    category: 'inversions',
  },
  {
    id: 'boss-gospel',
    level: 12,
    title: 'The Gospel Titan',
    subtitle: 'Chapter 4 Gate',
    description: 'Master a 1-6-2-5 progression across 5 keys.',
    goal: 5,
    xp: 650,
    category: 'gospel',
  },
];

export const BOSS_BY_ID: Record<string, BossBattleDefinition> = Object.fromEntries(
  BOSSES.map((b) => [b.id, b]),
);

/** The next boss the player needs to beat, given their level + cleared set. */
export function nextBoss(level: number, cleared: string[]): BossBattleDefinition | null {
  return (
    BOSSES.find((b) => !cleared.includes(b.id) && level >= b.level) ??
    BOSSES.find((b) => !cleared.includes(b.id)) ??
    null
  );
}
