import { AchievementDefinition } from '@/types';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  { id: 'first-scale', title: 'First Scale', description: 'Practice your very first scale.', tier: 'bronze', icon: '🎹' },
  { id: 'first-chord', title: 'First Chord', description: 'Play your first chord.', tier: 'bronze', icon: '🎶' },
  { id: 'first-inversion', title: 'First Inversion', description: 'Complete your first inversion drill.', tier: 'bronze', icon: '🔄' },
  { id: 'first-quest', title: 'Quest Begun', description: 'Complete your first daily quest.', tier: 'bronze', icon: '⭐' },
  { id: 'gospel-foundations', title: 'Gospel Foundations', description: 'Master a 2-5-1 progression.', tier: 'silver', icon: '⛪' },
  { id: 'jazz-explorer', title: 'Jazz Explorer', description: 'Play 5 different 7th chords.', tier: 'silver', icon: '🎷' },
  { id: 'church-ready', title: 'Church Ready', description: 'Master a gospel progression in 3 keys.', tier: 'silver', icon: '🙌' },
  { id: 'producer-pianist', title: 'Producer Pianist', description: 'Complete a producer challenge.', tier: 'silver', icon: '🎛️' },
  { id: 'ear-opener', title: 'Golden Ears', description: 'Score 100% on an ear-training round.', tier: 'silver', icon: '👂' },
  { id: 'streak-3', title: 'On a Roll', description: 'Reach a 3-day practice streak.', tier: 'bronze', icon: '🔥' },
  { id: 'streak-7', title: 'Dedicated', description: 'Reach a 7-day practice streak.', tier: 'gold', icon: '🔥' },
  { id: 'perfect-session', title: 'Flawless', description: 'Complete a perfect practice session.', tier: 'gold', icon: '💎' },
  { id: 'key-master', title: 'Key Master', description: 'Master a scale in all 12 keys.', tier: 'gold', icon: '🗝️' },
  { id: 'boss-1', title: 'Boss Slayer', description: 'Win your first Boss Battle.', tier: 'gold', icon: '🛡️' },
  { id: 'level-10', title: 'Gospel Musician', description: 'Reach Level 10.', tier: 'gold', icon: '🏅' },
  { id: 'legendary', title: 'Legendary Musician', description: 'Reach Level 100.', tier: 'legendary', icon: '👑' },
];

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDefinition> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);
