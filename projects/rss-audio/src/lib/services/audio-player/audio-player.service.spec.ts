import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AUDIO_PRESETS, AudioPresetName } from '../../presets/audio-presets/audio-presets';
import { AudioPlayerService } from './audio-player.service';

class MockAudioParam {
  public setValueAtTime = vi.fn();
  public exponentialRampToValueAtTime = vi.fn();
}

class MockAudioNode {
  public connect = vi.fn();
}

class MockOscillatorNode extends MockAudioNode {
  public type: OscillatorType = 'sine';
  public frequency = new MockAudioParam();
  public start = vi.fn();
  public stop = vi.fn();
}

class MockGainNode extends MockAudioNode {
  public gain = new MockAudioParam();
}

class MockBiquadFilterNode extends MockAudioNode {
  public type: BiquadFilterType = 'lowpass';
  public frequency = new MockAudioParam();
}

class MockBufferSourceNode extends MockAudioNode {
  public buffer: unknown = null;
  public start = vi.fn();
  public stop = vi.fn();
}

class MockAudioContext {
  public currentTime = 0;
  public sampleRate = 44100;
  public state: AudioContextState = 'running';
  public destination = new MockAudioNode();
  public resume = vi.fn().mockResolvedValue(undefined);
  public close = vi.fn().mockResolvedValue(undefined);
  public createOscillator = vi.fn(() => new MockOscillatorNode());
  public createGain = vi.fn(() => new MockGainNode());
  public createBiquadFilter = vi.fn(() => new MockBiquadFilterNode());
  public createBufferSource = vi.fn(() => new MockBufferSourceNode());
  public createBuffer = vi.fn((_ch: number, length: number) => ({
    getChannelData: () => new Float32Array(length),
  }));
}

describe('AudioPlayerService', () => {
  let mockCtx: MockAudioContext;
  let originalAudioContext: typeof window.AudioContext;

  beforeEach(() => {
    localStorage.clear();
    mockCtx = new MockAudioContext();
    originalAudioContext = window.AudioContext;
    (window as unknown as { AudioContext: unknown }).AudioContext = function () {
      return mockCtx;
    };
  });

  afterEach(() => {
    (window as unknown as { AudioContext: unknown }).AudioContext = originalAudioContext;
    localStorage.clear();
  });

  it('should register and play all built-in AUDIO_PRESETS', () => {
    TestBed.configureTestingModule({});
    const player = TestBed.inject(AudioPlayerService);

    const presetNames = Object.keys(AUDIO_PRESETS) as AudioPresetName[];
    expect(presetNames).toHaveLength(10);

    presetNames.forEach((preset) => {
      player.play(preset);
    });

    expect(mockCtx.createOscillator).toHaveBeenCalled();
    expect(mockCtx.createBufferSource).toHaveBeenCalledTimes(1);
    player.ngOnDestroy();
  });
});
