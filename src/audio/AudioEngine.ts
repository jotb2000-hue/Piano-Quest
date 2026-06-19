import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { Pitch } from '@/types';
import { frequencyOf, midiOf } from '@/music/notes';
import { renderToneBase64 } from './wav';

/**
 * AudioEngine plays piano tones generated at runtime (see ./wav).
 *
 * Generated WAV clips are cached on disk keyed by their content so repeat
 * playback is instant. Callers use simple helpers: playNote, playChord,
 * playSequence. UI sound effects (correct/wrong/levelup) reuse the same synth.
 */
class AudioEngineImpl {
  private ready = false;
  private cacheDir = `${FileSystem.cacheDirectory}pq-audio/`;
  private active: Audio.Sound[] = [];

  async init(): Promise<void> {
    if (this.ready) return;
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
      await FileSystem.makeDirectoryAsync(this.cacheDir, { intermediates: true }).catch(
        () => undefined,
      );
      this.ready = true;
    } catch {
      // Audio is best-effort; never crash the app over it.
      this.ready = false;
    }
  }

  private async fileFor(key: string, render: () => string): Promise<string> {
    const uri = `${this.cacheDir}${key}.wav`;
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) {
      const base64 = render();
      await FileSystem.writeAsStringAsync(uri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
    }
    return uri;
  }

  private async playUri(uri: string): Promise<Audio.Sound | null> {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true, volume: 1.0 },
      );
      this.active.push(sound);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync().catch(() => undefined);
          this.active = this.active.filter((s) => s !== sound);
        }
      });
      return sound;
    } catch {
      return null;
    }
  }

  /** Play a single note. */
  async playNote(pitch: Pitch, duration = 1.1): Promise<void> {
    await this.init();
    const midi = midiOf(pitch);
    const key = `n-${midi}-${Math.round(duration * 100)}`;
    const uri = await this.fileFor(key, () =>
      renderToneBase64([frequencyOf(midi)], { duration }),
    );
    await this.playUri(uri);
  }

  /** Play several notes simultaneously (a chord), optionally strummed. */
  async playChord(pitches: Pitch[], options: { duration?: number; strum?: number } = {}): Promise<void> {
    await this.init();
    const midis = pitches.map(midiOf);
    const duration = options.duration ?? 1.6;
    const strum = options.strum ?? 0;
    const key = `c-${midis.join('_')}-${Math.round(duration * 100)}-${Math.round(strum * 1000)}`;
    const uri = await this.fileFor(key, () =>
      renderToneBase64(midis.map(frequencyOf), { duration, strum }),
    );
    await this.playUri(uri);
  }

  /** Play notes one after another (a scale or melody). */
  async playSequence(pitches: Pitch[], gapMs = 230, noteDuration = 0.55): Promise<void> {
    await this.init();
    for (const pitch of pitches) {
      // Fire-and-wait so notes step in time.
      void this.playNote(pitch, noteDuration);
      await delay(gapMs);
    }
  }

  /** Short success "ding" used by the celebration system. */
  async playSuccess(): Promise<void> {
    await this.init();
    const key = 'sfx-success';
    const uri = await this.fileFor(key, () =>
      renderToneBase64([frequencyOf(76), frequencyOf(83), frequencyOf(88)], {
        duration: 0.5,
        strum: 0.05,
      }),
    );
    await this.playUri(uri);
  }

  async playError(): Promise<void> {
    await this.init();
    const key = 'sfx-error';
    const uri = await this.fileFor(key, () =>
      renderToneBase64([frequencyOf(54), frequencyOf(53)], { duration: 0.32 }),
    );
    await this.playUri(uri);
  }

  /** Triumphant fanfare for level-ups and boss wins. */
  async playFanfare(): Promise<void> {
    await this.init();
    const key = 'sfx-fanfare';
    const uri = await this.fileFor(key, () =>
      renderToneBase64(
        [60, 64, 67, 72].map(frequencyOf),
        { duration: 1.0, strum: 0.07 },
      ),
    );
    await this.playUri(uri);
  }

  async stopAll(): Promise<void> {
    const sounds = [...this.active];
    this.active = [];
    await Promise.all(sounds.map((s) => s.unloadAsync().catch(() => undefined)));
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const AudioEngine = new AudioEngineImpl();
