/**
 * Runtime piano-tone synthesis -> WAV (base64).
 *
 * We avoid bundling large sample packs by generating short WAV clips on the
 * fly using additive synthesis (a handful of harmonics) shaped by an ADSR-ish
 * envelope. The result is a warm, bell-like "electric piano" timbre that is
 * fully offline and tiny. Real samples can be swapped in behind AudioEngine
 * later without touching callers.
 */

const SAMPLE_RATE = 44100;

/** Relative amplitude of each harmonic partial (gives a piano-ish spectrum). */
const HARMONICS = [
  { mult: 1, amp: 1.0 },
  { mult: 2, amp: 0.5 },
  { mult: 3, amp: 0.28 },
  { mult: 4, amp: 0.16 },
  { mult: 6, amp: 0.08 },
];

function envelope(t: number, duration: number): number {
  const attack = 0.006;
  const decay = 0.18;
  const sustain = 0.55;
  const release = 0.32;
  const releaseStart = Math.max(duration - release, attack + decay);

  if (t < attack) return t / attack;
  if (t < attack + decay) {
    const x = (t - attack) / decay;
    return 1 - (1 - sustain) * x;
  }
  if (t < releaseStart) {
    // gentle natural decay during sustain
    return sustain * Math.exp(-0.6 * (t - attack - decay));
  }
  const r = (t - releaseStart) / release;
  const level = sustain * Math.exp(-0.6 * (releaseStart - attack - decay));
  return Math.max(0, level * (1 - r));
}

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/** Encode an array of mono float samples (-1..1) into a 16-bit PCM WAV. */
function encodeWav(samples: Float32Array): ArrayBuffer {
  const numFrames = samples.length;
  const buffer = new ArrayBuffer(44 + numFrames * 2);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + numFrames * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, numFrames * 2, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(i, i + chunk) as unknown as number[],
    );
  }
  // global.btoa exists in the Hermes/RN runtime.
  return globalThis.btoa(binary);
}

/**
 * Render one or more frequencies (a chord) into a base64 WAV string.
 * Notes can be staggered to create an arpeggio when `strum` > 0.
 */
export function renderToneBase64(
  frequencies: number[],
  options: { duration?: number; strum?: number; gain?: number } = {},
): string {
  const duration = options.duration ?? 1.4;
  const strum = options.strum ?? 0;
  const gain = options.gain ?? 0.9;
  const totalFrames = Math.ceil((duration + strum * frequencies.length) * SAMPLE_RATE);
  const samples = new Float32Array(totalFrames);

  const harmonicNorm = HARMONICS.reduce((sum, h) => sum + h.amp, 0);

  frequencies.forEach((freq, voiceIndex) => {
    const startFrame = Math.floor(strum * voiceIndex * SAMPLE_RATE);
    for (let i = 0; i < duration * SAMPLE_RATE; i++) {
      const frame = startFrame + i;
      if (frame >= totalFrames) break;
      const t = i / SAMPLE_RATE;
      const env = envelope(t, duration);
      let value = 0;
      for (const h of HARMONICS) {
        value += h.amp * Math.sin(2 * Math.PI * freq * h.mult * t);
      }
      value /= harmonicNorm;
      samples[frame] += value * env;
    }
  });

  // Normalize for polyphony so chords don't clip.
  const voiceScale = 1 / Math.max(1, Math.sqrt(frequencies.length));
  for (let i = 0; i < totalFrames; i++) {
    samples[i] *= gain * voiceScale;
  }

  return bufferToBase64(encodeWav(samples));
}
