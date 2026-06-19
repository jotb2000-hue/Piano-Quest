import { NoteName } from '@/types';
import { EarMode } from '@/game/challenges';

export type RootStackParamList = {
  Tabs: undefined;
  ScaleList: undefined;
  ScaleDetail: { scaleId: string; key?: NoteName; questId?: string };
  ChordList: undefined;
  ChordDetail: { chordId: string; key?: NoteName; questId?: string };
  InversionDetail: { chordId: string; key?: NoteName; questId?: string };
  ProgressionList: undefined;
  ProgressionDetail: { progressionId: string; key?: NoteName; questId?: string };
  Producer: undefined;
  BossBattle: { bossId: string };
  Achievements: undefined;
  PracticeSession: undefined;
  EarGame: { mode: EarMode };
};

export type TabParamList = {
  Today: undefined;
  Train: undefined;
  Practice: undefined;
  Ear: undefined;
  Profile: undefined;
};
