import { NoteName, Pitch } from '@/types';
import { ALL_KEYS, transpose } from '@/music/notes';
import { rootPitch, chordPitches, scalePitches, invert, progressionChords } from '@/music/theory';
import { SCALES } from '@/data/scales';
import { CHORDS, CHORD_BY_ID } from '@/data/chords';
import { PROGRESSIONS } from '@/data/progressions';
import { BASS_MOVES, INTERVALS } from '@/data/intervals';
import { AudioEngine } from '@/audio/AudioEngine';

/** A single multiple-choice listening challenge shared by ear training + bosses. */
export interface Challenge {
  prompt: string;
  play: () => void;
  options: { id: string; label: string }[];
  answerId: string;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomKey(): NoteName {
  return pick(ALL_KEYS) as NoteName;
}

/** Build a 4-option set: the answer plus 3 distinct distractors, shuffled. */
function options<T extends { id: string }>(
  answer: T,
  pool: T[],
  label: (t: T) => string,
): { options: { id: string; label: string }[]; answerId: string } {
  const distractors = shuffle(pool.filter((p) => p.id !== answer.id)).slice(0, 3);
  return {
    options: shuffle([answer, ...distractors]).map((t) => ({ id: t.id, label: label(t) })),
    answerId: answer.id,
  };
}

// Recognizable chord qualities for the chord game.
const CHORD_POOL = CHORDS.filter((c) =>
  ['maj', 'min', 'dim', 'aug', 'maj7', 'min7', 'dom7', 'sus4'].includes(c.id),
);

export function buildChordChallenge(): Challenge {
  const answer = pick(CHORD_POOL);
  const key = randomKey();
  const { options: opts, answerId } = options(answer, CHORD_POOL, (c) => c.label);
  return {
    prompt: 'Name this chord',
    play: () => void AudioEngine.playChord(chordPitches(answer, key), { strum: 0.03 }),
    options: opts,
    answerId,
  };
}

export function buildIntervalChallenge(): Challenge {
  const answer = pick(INTERVALS);
  const root = rootPitch(randomKey(), 4);
  const top = transpose(root, answer.semitones);
  const { options: opts, answerId } = options(answer, INTERVALS, (i) => i.label);
  return {
    prompt: 'Identify the interval',
    play: () => void AudioEngine.playSequence([root, top], 420, 0.7),
    options: opts,
    answerId,
  };
}

export function buildBassChallenge(): Challenge {
  const answer = pick(BASS_MOVES);
  // Low register so the motion reads as a bass line.
  const root = rootPitch(randomKey(), 2);
  const next = transpose(root, answer.delta);
  const { options: opts, answerId } = options(answer, BASS_MOVES, (b) => b.label);
  return {
    prompt: 'Which way does the bass move?',
    play: () => void AudioEngine.playSequence([root, next], 520, 0.85),
    options: opts,
    answerId,
  };
}

export function buildProgressionChallenge(): Challenge {
  const answer = pick(PROGRESSIONS);
  const key = randomKey();
  const chords = progressionChords(answer, key, CHORD_BY_ID);
  const { options: opts, answerId } = options(answer, PROGRESSIONS, (p) => p.label);
  return {
    prompt: 'Which progression is this?',
    play: () => void playChordsInTime(chords.map((c) => c.pitches)),
    options: opts,
    answerId,
  };
}

export function buildScaleChallenge(): Challenge {
  const answer = pick(SCALES);
  const key = randomKey();
  const { options: opts, answerId } = options(answer, SCALES, (s) => s.label);
  return {
    prompt: 'Which scale is this?',
    play: () => void AudioEngine.playSequence(scalePitches(answer, key), 200, 0.45),
    options: opts,
    answerId,
  };
}

const INVERSION_LABELS = ['Root Position', '1st Inversion', '2nd Inversion'];

export function buildInversionChallenge(): Challenge {
  const chord = pick(CHORDS.filter((c) => c.intervals.length >= 3));
  const key = randomKey();
  const inversion = Math.floor(Math.random() * 3);
  const pitches = invert(chordPitches(chord, key), inversion);
  return {
    prompt: 'Which inversion is this?',
    play: () => void AudioEngine.playChord(pitches, { strum: 0.05 }),
    options: INVERSION_LABELS.map((l, i) => ({ id: `${i}`, label: l })),
    answerId: `${inversion}`,
  };
}

async function playChordsInTime(chords: Pitch[][], gapMs = 780): Promise<void> {
  for (const c of chords) {
    void AudioEngine.playChord(c, { duration: 0.9, strum: 0.03 });
    await new Promise((r) => setTimeout(r, gapMs));
  }
}

export type EarMode = 'chord' | 'interval' | 'bass' | 'progression';

const EAR_BUILDERS: Record<EarMode, () => Challenge> = {
  chord: buildChordChallenge,
  interval: buildIntervalChallenge,
  bass: buildBassChallenge,
  progression: buildProgressionChallenge,
};

export function buildEarChallenge(mode: EarMode): Challenge {
  return EAR_BUILDERS[mode]();
}

/** Map a boss category to its listening challenge generator. */
export function buildBossChallenge(category: string): Challenge {
  switch (category) {
    case 'scales':
      return buildScaleChallenge();
    case 'inversions':
      return buildInversionChallenge();
    case 'gospel':
      return buildProgressionChallenge();
    default:
      return buildChordChallenge();
  }
}
