import { SynthSound } from '../../models/synth-sound.model';

export type AudioPresetName =
  | 'click'
  | 'pop'
  | 'success'
  | 'error'
  | 'warning'
  | 'notification'
  | 'coin'
  | 'laser'
  | 'explosion'
  | 'levelUp';

export const AUDIO_PRESETS: Readonly<Record<AudioPresetName, SynthSound>> = {
  click: {
    tones: [{ type: 'sine', frequency: 620, endFrequency: 420, duration: 0.04, volume: 0.14 }],
  },
  pop: {
    tones: [{ type: 'triangle', frequency: 280, endFrequency: 640, duration: 0.06, volume: 0.16 }],
  },
  success: {
    tones: [
      { type: 'triangle', frequency: 523.25, duration: 0.08, volume: 0.16, delay: 0 },
      { type: 'triangle', frequency: 659.25, duration: 0.08, volume: 0.16, delay: 0.07 },
      { type: 'triangle', frequency: 783.99, duration: 0.12, volume: 0.18, delay: 0.14 },
    ],
  },
  error: {
    tones: [
      { type: 'sawtooth', frequency: 240, endFrequency: 180, duration: 0.11, volume: 0.14, delay: 0 },
      {
        type: 'sawtooth',
        frequency: 180,
        endFrequency: 120,
        duration: 0.16,
        volume: 0.14,
        delay: 0.11,
      },
    ],
  },
  warning: {
    tones: [
      { type: 'square', frequency: 520, duration: 0.075, volume: 0.11, delay: 0 },
      { type: 'square', frequency: 520, duration: 0.075, volume: 0.11, delay: 0.11 },
    ],
  },
  notification: {
    tones: [
      { type: 'sine', frequency: 587.33, duration: 0.09, volume: 0.16, delay: 0 },
      { type: 'sine', frequency: 880, duration: 0.16, volume: 0.16, delay: 0.09 },
    ],
  },
  coin: {
    tones: [
      { type: 'square', frequency: 987.77, duration: 0.07, volume: 0.13, delay: 0 },
      { type: 'square', frequency: 1318.51, duration: 0.18, volume: 0.13, delay: 0.07 },
    ],
  },
  laser: {
    tones: [{ type: 'square', frequency: 880, endFrequency: 220, duration: 0.09, volume: 0.14 }],
  },
  explosion: {
    tones: [{ type: 'sawtooth', frequency: 170, endFrequency: 32, duration: 0.28, volume: 0.22 }],
    noise: {
      duration: 0.28,
      volume: 0.22,
      filterFrequency: 1100,
      endFilterFrequency: 160,
    },
  },
  levelUp: {
    tones: [523.25, 659.25, 783.99, 1046.5].map((frequency, index) => ({
      type: 'triangle' as const,
      frequency,
      duration: 0.09,
      volume: 0.16,
      delay: index * 0.075,
    })),
  },
};
