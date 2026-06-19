import { useCallback } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useCelebration } from './Celebration';
import { evaluateAchievements } from './achievements';

type RepKind =
  | 'scalesPracticed'
  | 'chordsPracticed'
  | 'inversionsPracticed'
  | 'progressionsPracticed';

/**
 * Central reward orchestration: award XP, record reps/mastery, run achievement
 * checks, and fire the matching celebrations (confetti / toasts / level-up).
 * Screens call these instead of poking the store directly so the "juice" is
 * always consistent.
 */
export function useRewards() {
  const celebrate = useCelebration();

  /** Grant XP and trigger the level-up takeover if a threshold was crossed. */
  const grantXp = useCallback(
    (amount: number) => {
      const result = useGameStore.getState().addXp(amount);
      if (result.leveledUp) {
        setTimeout(
          () => celebrate.levelUp({ level: result.toLevel, title: result.toTitle }),
          450,
        );
      }
      return result;
    },
    [celebrate],
  );

  /** Unlock any newly-earned achievements and stagger their banners. */
  const syncAchievements = useCallback(() => {
    const store = useGameStore.getState();
    const earned = evaluateAchievements(store);
    earned.forEach((id, i) => {
      if (store.unlockAchievement(id)) {
        setTimeout(() => celebrate.achievement(id), 700 + i * 1600);
      }
    });
  }, [celebrate]);

  /** Plain XP award with a floating toast (e.g. correct ear-training answer). */
  const awardXp = useCallback(
    (amount: number, label?: string) => {
      celebrate.xp(amount, label);
      const result = grantXp(amount);
      syncAchievements();
      return result;
    },
    [celebrate, grantXp, syncAchievements],
  );

  /** Record a successful rep of an item, grant XP, and celebrate mastery. */
  const completeRep = useCallback(
    (params: { key: string; kind: RepKind; xp: number; label: string }) => {
      const store = useGameStore.getState();
      const wasMastered = store.mastery[params.key]?.mastered ?? false;
      const record = store.recordRep(params.key, params.kind);
      store.touchStreak();

      if (record.mastered && !wasMastered) {
        celebrate.burst(`${params.label} Mastered`, params.xp);
      } else {
        celebrate.xp(params.xp, params.label);
      }
      grantXp(params.xp);
      syncAchievements();
      return record;
    },
    [celebrate, grantXp, syncAchievements],
  );

  const completeQuest = useCallback(
    (questId: string, xp: number, title: string) => {
      const store = useGameStore.getState();
      if (!store.completeQuest(questId)) return false;
      store.touchStreak();
      celebrate.burst(title, xp);
      grantXp(xp);
      syncAchievements();
      return true;
    },
    [celebrate, grantXp, syncAchievements],
  );

  const clearBoss = useCallback(
    (bossId: string, xp: number, title: string) => {
      const store = useGameStore.getState();
      store.clearBoss(bossId);
      store.touchStreak();
      celebrate.burst(`${title} Defeated!`, xp);
      grantXp(xp);
      syncAchievements();
    },
    [celebrate, grantXp, syncAchievements],
  );

  const unlockAchievementDirect = useCallback(
    (id: string) => {
      if (useGameStore.getState().unlockAchievement(id)) {
        celebrate.achievement(id);
      }
    },
    [celebrate],
  );

  return { awardXp, completeRep, completeQuest, clearBoss, unlockAchievementDirect };
}
