# 🎹 Piano Quest

**Level Up Your Piano Skills.**

Piano Quest is a gamified piano-learning adventure built with React Native + Expo.
Instead of a dry reference app, it turns growing from beginner to advanced into a
game: daily quests, XP, levels, achievements, skill trees, ear-training mini-games,
a producer mode, and **Boss Battles** that gate each new chapter.

## ✨ Features (current build)

- **Today's Quest home** — level ring, XP, streak, next unlock, skill focus, and a
  big *Start Practice* button.
- **Daily Quest system** — three deterministic quests per day with XP rewards and
  completion celebrations.
- **XP + Leveling** — 100-level curve with milestone titles (Piano Explorer →
  Gospel Musician → Jazz Architect → Producer Pianist → Legendary Musician).
- **Celebration system** — confetti, floating XP toasts, achievement banners, and
  level-up takeovers, all with haptics + synthesized sound effects.
- **Skill trees** — Scales, Chords, Inversions, Gospel/Progressions, Producer.
- **Scales** — 10 scale types in all 12 keys, with keyboard visualization,
  fingering, audio, and per-key mastery tracking.
- **Chords** — 20 chord types (triads → 13ths → altered) with voicings and uses.
- **Inversions** — root/1st/2nd/3rd with a drill mode.
- **Gospel & progressions** — 1-4, 2-5-1, 1-6-2-5, 7-3-6, walkdowns, neo-soul, each
  with church + producer application notes.
- **Ear Training** — chord-identification mini-game with scoring + XP.
- **Producer Mode** — interactive 4-bar chord-loop builder.
- **Boss Battles** — category challenges (identify-by-ear with boss HP + lives) that
  unlock the next chapter.
- **Guided Practice Session** — Warmup → Scale → Chord → Inversion → Progression →
  Reward, with a perfect-session bonus.
- **Offline persistence** — Zustand + AsyncStorage. All progress is saved locally.
- **Audio** — every Play button works offline via runtime WAV synthesis (no bundled
  sample packs); real samples can be swapped in behind `AudioEngine` later.

## 🏗️ Architecture

```
src/
  audio/        Runtime WAV synth + AudioEngine (expo-av playback + caching)
  components/   Reusable UI primitives (Screen, Card, Button, PianoKeyboard, …)
  data/         Music + game content (scales, chords, progressions, levels, …)
  game/         Reward orchestration, celebration system, achievement checks
  music/        Music-theory helpers (notes, intervals, scale/chord builders)
  navigation/   Tab + stack navigators
  screens/      Feature screens
  store/        Zustand persisted game state
  theme/        Colors, typography, spacing
```

## 🚀 Run it

```bash
npm install
npm run ios      # or: npm run android / npm start
npm run typecheck
```

Requires the [Expo](https://docs.expo.dev/) toolchain. Open in the iOS Simulator or
the Expo Go app.

## 🎨 Design

Black / Gold / White core palette with Purple, Blue, Emerald, and Orange accents
reserved for rewards, achievements, and category coding. Mobile-first, dark, and
built to feel native to iOS.
