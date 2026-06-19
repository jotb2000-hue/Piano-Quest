import { ACHIEVEMENTS } from '@/data/achievements';
import { levelFromXp } from '@/data/levels';
import { CHORDS } from '@/data/chords';
import { ALL_KEYS } from '@/music/notes';
import type { useGameStore } from '@/store/useGameStore';

type GameSnapshot = ReturnType<typeof useGameStore.getState>;

/**
 * Pure evaluation of which achievements *should* be unlocked given the current
 * snapshot. Returns ids not yet present in state.achievements.
 */
export function evaluateAchievements(state: GameSnapshot): string[] {
  const unlocked = new Set(state.achievements);
  const earned: string[] = [];
  const add = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) earned.push(id);
  };

  const { stats } = state;
  const level = levelFromXp(state.totalXp).level;

  add('first-scale', stats.scalesPracticed >= 1);
  add('first-chord', stats.chordsPracticed >= 1);
  add('first-inversion', stats.inversionsPracticed >= 1);
  add('first-quest', stats.questsCompleted >= 1);
  add('producer-pianist', stats.questsCompleted >= 1 && stats.progressionsPracticed >= 1);
  add('streak-3', state.streakCount >= 3);
  add('streak-7', state.streakCount >= 7);
  add('perfect-session', stats.perfectSessions >= 1);
  add('boss-1', state.clearedBosses.length >= 1);
  add('level-10', level >= 10);
  add('legendary', level >= 100);

  // Gospel foundations: any 2-5-1 progression mastered in any key.
  const masteredProg251 = Object.entries(state.mastery).some(
    ([key, rec]) => key.startsWith('prog:2-5-1:') && rec.mastered,
  );
  add('gospel-foundations', masteredProg251);

  // Church ready: a gospel progression mastered in 3+ keys.
  const gospelProgKeys = new Set(
    Object.entries(state.mastery)
      .filter(([key, rec]) => key.startsWith('prog:') && rec.mastered)
      .map(([key]) => key),
  );
  add('church-ready', gospelProgKeys.size >= 3);

  // Jazz explorer: 5 distinct 7th chords practiced (any key).
  const seventhIds = new Set(
    CHORDS.filter((c) => c.intervals.length >= 4 && c.id.includes('7')).map((c) => c.id),
  );
  const practicedSevenths = new Set(
    Object.keys(state.mastery)
      .filter((k) => k.startsWith('chord:'))
      .map((k) => k.split(':')[1])
      .filter((id) => seventhIds.has(id)),
  );
  add('jazz-explorer', practicedSevenths.size >= 5);

  // Key master: any single scale mastered across all 12 keys.
  const scaleKeyCounts: Record<string, Set<string>> = {};
  for (const [key, rec] of Object.entries(state.mastery)) {
    if (!key.startsWith('scale:') || !rec.mastered) continue;
    const [, scaleId, noteKey] = key.split(':');
    (scaleKeyCounts[scaleId] ??= new Set()).add(noteKey);
  }
  add(
    'key-master',
    Object.values(scaleKeyCounts).some((set) => set.size >= ALL_KEYS.length),
  );

  // ear-opener is awarded directly by the ear-training screen.
  return earned;
}

export const ALL_ACHIEVEMENT_IDS = ACHIEVEMENTS.map((a) => a.id);
