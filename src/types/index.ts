/** Core domain types for Piano Quest. */

export type SkillCategory =
  | 'scales'
  | 'chords'
  | 'inversions'
  | 'gospel'
  | 'jazz'
  | 'rnb'
  | 'ear'
  | 'production';

/** A pitch class name, sharp-spelled. */
export type NoteName =
  | 'C'
  | 'C#'
  | 'D'
  | 'D#'
  | 'E'
  | 'F'
  | 'F#'
  | 'G'
  | 'G#'
  | 'A'
  | 'A#'
  | 'B';

/** A specific note with an octave, e.g. { name: 'C', octave: 4 }. */
export interface Pitch {
  name: NoteName;
  octave: number;
}

export type ScaleType =
  | 'major'
  | 'naturalMinor'
  | 'harmonicMinor'
  | 'melodicMinor'
  | 'majorPentatonic'
  | 'minorPentatonic'
  | 'blues'
  | 'dorian'
  | 'mixolydian'
  | 'lydian';

export interface ScaleDefinition {
  id: string;
  type: ScaleType;
  label: string;
  /** Semitone intervals from the root (0-based). */
  intervals: number[];
  description: string;
  /** Suggested right-hand fingering for one octave ascending. */
  fingering: number[];
  category: SkillCategory;
  xp: number;
}

export interface ChordDefinition {
  id: string;
  label: string;
  shortLabel: string;
  /** Semitone intervals from the root. */
  intervals: number[];
  description: string;
  uses: string;
  category: SkillCategory;
  xp: number;
}

export interface ProgressionDefinition {
  id: string;
  label: string;
  /** Roman-numeral-ish description of the movement. */
  numerals: string;
  description: string;
  churchApplication: string;
  producerApplication: string;
  /** Chords as scale-degree roots + chord type id, resolved against a key at runtime. */
  steps: ProgressionStep[];
  category: SkillCategory;
  xp: number;
}

export interface ProgressionStep {
  /** Scale degree of the root (1-7). */
  degree: number;
  /** Optional chromatic alteration in semitones applied to the degree root. */
  alter?: number;
  chordId: string;
  label: string;
}

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'legendary';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  tier: AchievementTier;
  icon: string;
}

export interface LevelDefinition {
  level: number;
  title: string;
  /** Total cumulative XP required to reach this level. */
  xpRequired: number;
}

export type QuestKind =
  | 'scale'
  | 'chord'
  | 'inversion'
  | 'progression'
  | 'ear'
  | 'producer';

export interface DailyQuest {
  id: string;
  kind: QuestKind;
  title: string;
  subtitle: string;
  category: SkillCategory;
  xp: number;
  /** Route + params to start the quest. */
  target: QuestTarget;
}

export interface QuestTarget {
  screen: string;
  params?: Record<string, string>;
}

export interface BossBattleDefinition {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  description: string;
  /** Number of correct reps required to win. */
  goal: number;
  xp: number;
  category: SkillCategory;
}

/** A record of mastery progress for a single trainable item. */
export interface MasteryRecord {
  /** 0..1 mastery, accumulates with successful reps. */
  progress: number;
  reps: number;
  mastered: boolean;
  lastPracticed: number | null;
}

export interface PracticeSessionResult {
  date: number;
  xpEarned: number;
  stepsCompleted: number;
  perfect: boolean;
}
