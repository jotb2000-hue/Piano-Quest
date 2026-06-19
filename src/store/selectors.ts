import { useGameStore } from './useGameStore';
import { levelFromXp } from '@/data/levels';

/** Reactive level/XP info derived from total XP. */
export function useLevelInfo() {
  const totalXp = useGameStore((s) => s.totalXp);
  return { totalXp, ...levelFromXp(totalXp) };
}
