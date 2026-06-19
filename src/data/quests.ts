import { DailyQuest, NoteName } from '@/types';
import { ALL_KEYS } from '@/music/notes';
import { SCALES } from './scales';
import { CHORDS } from './chords';
import { PROGRESSIONS } from './progressions';

/** Deterministic PRNG so a given day always yields the same quests. */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Stable integer key for a date (YYYYMMDD). */
export function dayKey(date = new Date()): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Generate the day's quests. Three quests of mixed kinds, scaled lightly by
 * level so higher-level players see meatier challenges.
 */
export function generateDailyQuests(level: number, date = new Date()): DailyQuest[] {
  const rng = seededRandom(dayKey(date));
  const key = pick(rng, ALL_KEYS) as NoteName;
  const key2 = pick(rng, ALL_KEYS) as NoteName;

  const scale = pick(rng, SCALES);
  const advancedChords = CHORDS.filter((c) => c.intervals.length >= 4);
  const chord = pick(rng, level >= 5 ? advancedChords : CHORDS);
  const progression = pick(rng, PROGRESSIONS);

  const scaleQuestId = `q-scale-${dayKey(date)}`;
  const chordQuestId = `q-chord-${dayKey(date)}`;
  const progQuestId = `q-prog-${dayKey(date)}`;

  const quests: DailyQuest[] = [
    {
      id: scaleQuestId,
      kind: 'scale',
      title: `Learn the ${key} ${scale.label} Scale`,
      subtitle: scale.description,
      category: 'scales',
      xp: scale.xp,
      target: { screen: 'ScaleDetail', params: { scaleId: scale.id, key, questId: scaleQuestId } },
    },
    {
      id: chordQuestId,
      kind: 'chord',
      title: `Master the ${key2} ${chord.label}`,
      subtitle: chord.uses,
      category: 'chords',
      xp: chord.xp,
      target: { screen: 'ChordDetail', params: { chordId: chord.id, key: key2, questId: chordQuestId } },
    },
    {
      id: progQuestId,
      kind: 'progression',
      title: `Practice the ${progression.label}`,
      subtitle: progression.churchApplication,
      category: progression.category,
      xp: progression.xp,
      target: {
        screen: 'ProgressionDetail',
        params: { progressionId: progression.id, key, questId: progQuestId },
      },
    },
  ];

  return quests;
}
