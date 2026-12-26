import { AUDIO_PRESETS, AudioPresetName } from './audio-presets';

describe('AUDIO_PRESETS', () => {
  it('should define valid tones or noise for every built-in preset', () => {
    const names = Object.keys(AUDIO_PRESETS) as AudioPresetName[];
    expect(names).toHaveLength(10);

    for (const name of names) {
      const sound = AUDIO_PRESETS[name];
      const hasTones = (sound.tones?.length ?? 0) > 0;
      const hasNoise = sound.noise !== undefined;
      expect(hasTones || hasNoise).toBe(true);
    }
  });
});
