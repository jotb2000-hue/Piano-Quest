import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MasteryRecord, PracticeSessionResult } from '@/types';
import { levelFromXp } from '@/data/levels';

/** How much a single successful rep advances mastery (0..1). */
const REP_GAIN = 0.34;

export interface LevelUpInfo {
  leveledUp: boolean;
  fromLevel: number;
  toLevel: number;
  toTitle: string;
}

interface GameState {
  totalXp: number;
  streakCount: number;
  lastPracticeDay: string | null;
  mastery: Record<string, MasteryRecord>;
  achievements: string[];
  completedQuests: string[];
  favorites: string[];
  clearedBosses: string[];
  history: PracticeSessionResult[];
  /** Lifetime counters used for achievement checks. */
  stats: {
    scalesPracticed: number;
    chordsPracticed: number;
    inversionsPracticed: number;
    progressionsPracticed: number;
    questsCompleted: number;
    perfectSessions: number;
  };

  // --- actions ---
  addXp: (amount: number) => LevelUpInfo;
  recordRep: (key: string, kind: keyof GameState['stats']) => MasteryRecord;
  completeQuest: (questId: string) => boolean;
  unlockAchievement: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  recordSession: (result: PracticeSessionResult) => void;
  clearBoss: (id: string) => void;
  touchStreak: () => void;
  resetProgress: () => void;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function isYesterday(prev: string): boolean {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return prev === `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const initialStats: GameState['stats'] = {
  scalesPracticed: 0,
  chordsPracticed: 0,
  inversionsPracticed: 0,
  progressionsPracticed: 0,
  questsCompleted: 0,
  perfectSessions: 0,
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      totalXp: 0,
      streakCount: 0,
      lastPracticeDay: null,
      mastery: {},
      achievements: [],
      completedQuests: [],
      favorites: [],
      clearedBosses: [],
      history: [],
      stats: initialStats,

      addXp: (amount) => {
        const before = levelFromXp(get().totalXp);
        const nextTotal = get().totalXp + amount;
        set({ totalXp: nextTotal });
        const after = levelFromXp(nextTotal);
        return {
          leveledUp: after.level > before.level,
          fromLevel: before.level,
          toLevel: after.level,
          toTitle: after.title,
        };
      },

      recordRep: (key, kind) => {
        const existing = get().mastery[key] ?? {
          progress: 0,
          reps: 0,
          mastered: false,
          lastPracticed: null,
        };
        const progress = Math.min(1, existing.progress + REP_GAIN);
        const updated: MasteryRecord = {
          progress,
          reps: existing.reps + 1,
          mastered: progress >= 1,
          lastPracticed: Date.now(),
        };
        set((state) => ({
          mastery: { ...state.mastery, [key]: updated },
          stats: { ...state.stats, [kind]: state.stats[kind] + 1 },
        }));
        return updated;
      },

      completeQuest: (questId) => {
        if (get().completedQuests.includes(questId)) return false;
        set((state) => ({
          completedQuests: [...state.completedQuests, questId],
          stats: { ...state.stats, questsCompleted: state.stats.questsCompleted + 1 },
        }));
        return true;
      },

      unlockAchievement: (id) => {
        if (get().achievements.includes(id)) return false;
        set((state) => ({ achievements: [...state.achievements, id] }));
        return true;
      },

      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((f) => f !== id)
            : [...state.favorites, id],
        })),

      recordSession: (result) =>
        set((state) => ({
          history: [result, ...state.history].slice(0, 60),
          stats: {
            ...state.stats,
            perfectSessions: state.stats.perfectSessions + (result.perfect ? 1 : 0),
          },
        })),

      clearBoss: (id) =>
        set((state) => ({
          clearedBosses: state.clearedBosses.includes(id)
            ? state.clearedBosses
            : [...state.clearedBosses, id],
        })),

      touchStreak: () => {
        const today = todayKey();
        const last = get().lastPracticeDay;
        if (last === today) return;
        const nextCount = last && isYesterday(last) ? get().streakCount + 1 : 1;
        set({ streakCount: nextCount, lastPracticeDay: today });
      },

      resetProgress: () =>
        set({
          totalXp: 0,
          streakCount: 0,
          lastPracticeDay: null,
          mastery: {},
          achievements: [],
          completedQuests: [],
          favorites: [],
          clearedBosses: [],
          history: [],
          stats: initialStats,
        }),
    }),
    {
      name: 'piano-quest-state-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);
