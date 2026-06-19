import { LevelDefinition } from '@/types';

/**
 * Leveling curve. XP required grows smoothly; titles mark milestone identities.
 * xpRequired is cumulative total XP to *reach* that level.
 */
const TITLES: Record<number, string> = {
  1: 'Piano Explorer',
  2: 'Note Finder',
  3: 'Scale Seeker',
  5: 'Chord Builder',
  7: 'Groove Apprentice',
  10: 'Gospel Musician',
  13: 'Soul Stylist',
  15: 'Harmony Hunter',
  20: 'Jazz Architect',
  25: 'Reharmonizer',
  30: 'Producer Pianist',
  40: 'Sound Sculptor',
  50: 'Keyboard Master',
  70: 'Virtuoso',
  100: 'Legendary Musician',
};

/** XP needed to go from (level-1) -> level. */
function xpForLevel(level: number): number {
  return Math.round(80 + (level - 1) * 55 + Math.pow(level - 1, 1.7) * 6);
}

function buildLevels(max: number): LevelDefinition[] {
  const levels: LevelDefinition[] = [];
  let cumulative = 0;
  let lastTitle = TITLES[1];
  for (let level = 1; level <= max; level++) {
    if (level > 1) cumulative += xpForLevel(level);
    if (TITLES[level]) lastTitle = TITLES[level];
    levels.push({ level, title: lastTitle, xpRequired: cumulative });
  }
  return levels;
}

export const LEVELS: LevelDefinition[] = buildLevels(100);

/** Resolve the player's current level + progress from total XP. */
export function levelFromXp(totalXp: number): {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForNext: number;
  progress: number;
  nextTitle: string | null;
} {
  let current = LEVELS[0];
  for (const def of LEVELS) {
    if (totalXp >= def.xpRequired) current = def;
    else break;
  }
  const next = LEVELS.find((l) => l.level === current.level + 1) ?? null;
  const xpIntoLevel = totalXp - current.xpRequired;
  const xpForNext = next ? next.xpRequired - current.xpRequired : 0;
  const progress = next ? Math.min(1, xpIntoLevel / xpForNext) : 1;
  const nextTitle =
    next && next.title !== current.title ? next.title : findNextTitle(current.level);
  return {
    level: current.level,
    title: current.title,
    xpIntoLevel,
    xpForNext,
    progress,
    nextTitle,
  };
}

function findNextTitle(level: number): string | null {
  const upcoming = Object.keys(TITLES)
    .map(Number)
    .filter((l) => l > level)
    .sort((a, b) => a - b)[0];
  return upcoming ? TITLES[upcoming] : null;
}

export function levelTitleFor(level: number): string {
  return LEVELS.find((l) => l.level === level)?.title ?? 'Musician';
}
