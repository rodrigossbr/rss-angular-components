import { Injectable, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AudioDefinitions } from '../../models/audio-action.model';
import { AUDIO_PRESETS } from '../../presets/audio-presets/audio-presets';
import { AudioService } from './audio.service';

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

class MockHtmlAudioElement {
  public volume = 1;
  public loop = false;
  public currentTime = 0;
  public play = vi.fn().mockResolvedValue(undefined);
  public pause = vi.fn();

  public constructor(public readonly src: string) {}
}

type TestAction = 'beep' | 'boom' | 'song' | 'throttled' | 'dynamic';

@Injectable()
class TestAudioService extends AudioService<TestAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<TestAction> {
    return {
      actions: [
        {
          action: 'beep',
          synth: {
            tones: [{ type: 'square', frequency: 880, endFrequency: 220, duration: 0.1, volume: 0.2 }],
          },
        },
        {
          action: 'boom',
          synth: AUDIO_PRESETS.explosion,
        },
        {
          action: 'song',
          path: 'assets/theme.ogg',
          volume: 0.8,
          loop: true,
        },
        {
          action: 'throttled',
          synth: {
            tones: [{ type: 'sine', frequency: 520, duration: 0.05, volume: 0.1 }],
          },
          throttleMs: 500,
        },
      ],
    };
  }
}

@Injectable()
class DefaultEmptyAudioService extends AudioService<'noop'> {
  public constructor() {
    super();
  }
}

describe('AudioService', () => {
  let mockCtx: MockAudioContext;
  let createdAudios: MockHtmlAudioElement[];
  let originalAudioContext: typeof window.AudioContext;
  let originalAudio: typeof Audio;

  beforeEach(() => {
    localStorage.clear();
    mockCtx = new MockAudioContext();
    createdAudios = [];

    originalAudioContext = window.AudioContext;
    originalAudio = globalThis.Audio;

    (window as unknown as { AudioContext: unknown }).AudioContext = function () {
      return mockCtx;
    };
    (globalThis as unknown as { Audio: unknown }).Audio = function (src: string) {
      const instance = new MockHtmlAudioElement(src);
      createdAudios.push(instance);
      return instance;
    };
  });

  afterEach(() => {
    (window as unknown as { AudioContext: unknown }).AudioContext = originalAudioContext;
    (globalThis as unknown as { Audio: unknown }).Audio = originalAudio;
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should play synth tones, noise, file audio, and respect volume scaling & mute', () => {
    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const service = TestBed.inject(TestAudioService);

    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('assets/theme.ogg');
    expect(createdAudios[0].loop).toBe(true);
    expect(createdAudios[0].volume).toBeCloseTo(0.8);

    service.play('beep');
    service.play('boom');
    service.play('song', { volume: 0.5 });

    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(2);
    expect(mockCtx.createBufferSource).toHaveBeenCalledTimes(1);
    expect(createdAudios[0].play).toHaveBeenCalledTimes(1);
    expect(createdAudios[0].volume).toBeCloseTo(0.4);

    service.setVolume(0.5);
    TestBed.tick();
    expect(createdAudios[0].volume).toBeCloseTo(0.4);

    service.setVolume(0);
    service.play('beep');
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(2);

    service.setVolume(1);
    service.toggleMute();
    TestBed.tick();
    expect(service.isMuted()).toBe(true);
    expect(createdAudios[0].pause).toHaveBeenCalled();

    service.play('beep');
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(2);

    service.setMuted(false);
    service.stop('song');
    service.stop();
    expect(createdAudios[0].currentTime).toBe(0);

    service.ngOnDestroy();
    expect(mockCtx.close).toHaveBeenCalledTimes(1);
  });

  it('should enforce throttleMs, allow force override, and support resetThrottle', () => {
    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const service = TestBed.inject(TestAudioService);

    service.play('throttled', { now: 1000 });
    service.play('throttled', { now: 1200 });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(1);

    service.play('throttled', { now: 1250, force: true });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(2);

    service.play('throttled', { now: 1600 });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(3);

    service.resetThrottle('throttled');
    service.play('throttled', { now: 1650 });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(4);

    service.resetThrottle();
    service.play('throttled', { now: 1660 });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(5);

    service.ngOnDestroy();
  });

  it('should handle dynamic registration, unknown actions, suspended context, and webkit fallback', () => {
    mockCtx.state = 'suspended';
    TestBed.configureTestingModule({
      providers: [TestAudioService, DefaultEmptyAudioService],
    });
    const service = TestBed.inject(TestAudioService);
    const emptyService = TestBed.inject(DefaultEmptyAudioService);

    expect(emptyService.audioDefinitions()).toEqual({ actions: [] });
    emptyService.play('noop');

    service.play('dynamic');
    expect(mockCtx.createOscillator).not.toHaveBeenCalled();

    service.registerAction({
      action: 'dynamic',
      synth: {
        tones: [{ type: 'triangle', frequency: 440, duration: 0.05, volume: 0.1, delay: 0.02 }],
        noise: { duration: 0.05, volume: 0.1, filterFrequency: 800, delay: 0.01 },
      },
    });
    service.play('dynamic', { volume: Number.NaN });
    expect(mockCtx.resume).toHaveBeenCalledTimes(1);
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(1);
    expect(mockCtx.createBufferSource).toHaveBeenCalledTimes(1);

    service.ngOnDestroy();
    emptyService.ngOnDestroy();
  });

  it('should degrade gracefully when AudioContext is unavailable or throws, and under SSR', () => {
    (window as unknown as { AudioContext: unknown }).AudioContext = undefined;
    (window as unknown as { webkitAudioContext: unknown }).webkitAudioContext = undefined;

    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const noCtxService = TestBed.inject(TestAudioService);
    expect(() => {
      noCtxService.play('beep');
    }).not.toThrow();
    noCtxService.ngOnDestroy();

    TestBed.resetTestingModule();
    (window as unknown as { webkitAudioContext: unknown }).webkitAudioContext = function () {
      throw new Error('Blocked');
    };
    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const throwingService = TestBed.inject(TestAudioService);
    expect(() => {
      throwingService.play('beep');
    }).not.toThrow();
    throwingService.ngOnDestroy();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }, TestAudioService],
    });
    const ssrService = TestBed.inject(TestAudioService);
    expect(() => {
      ssrService.play('beep');
      ssrService.playSynth(AUDIO_PRESETS.click);
      ssrService.stop();
    }).not.toThrow();
    ssrService.ngOnDestroy();
  });

  it('should swallow rejected promises from resume, play, close and handle missing global Audio', async () => {
    mockCtx.state = 'suspended';
    mockCtx.resume.mockRejectedValueOnce(new Error('Autoplay blocked'));
    mockCtx.close.mockRejectedValueOnce(new Error('Close failed'));

    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const service = TestBed.inject(TestAudioService);
    createdAudios[0].play.mockRejectedValueOnce(new Error('NotAllowedError'));

    service.play('beep');
    service.play('song');
    service.ngOnDestroy();

    await Promise.resolve();
    expect(mockCtx.resume).toHaveBeenCalledTimes(1);
    expect(createdAudios[0].play).toHaveBeenCalledTimes(1);
    expect(mockCtx.close).toHaveBeenCalledTimes(1);

    TestBed.resetTestingModule();
    (globalThis as unknown as { Audio: unknown }).Audio = undefined;
    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const noHtmlAudioService = TestBed.inject(TestAudioService);
    expect(() => {
      noHtmlAudioService.play('song');
      noHtmlAudioService.stop('song');
    }).not.toThrow();
    noHtmlAudioService.ngOnDestroy();
  });

  it('should cover default file options, Date.now throttle fallback, non-promise play, and closed context', () => {
    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    const service = TestBed.inject(TestAudioService);

    service.registerAction({
      action: 'dynamic',
      path: 'assets/default.ogg',
    });
    const defaultAudio = createdAudios[createdAudios.length - 1];
    expect(defaultAudio.loop).toBe(false);
    expect(defaultAudio.volume).toBeCloseTo(1);

    defaultAudio.play.mockReturnValueOnce(undefined);
    service.play('dynamic');
    expect(defaultAudio.play).toHaveBeenCalledTimes(1);

    service.setVolume(0.5);
    TestBed.tick();
    expect(defaultAudio.volume).toBeCloseTo(0.5);

    service.play('throttled');
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(1);

    mockCtx.state = 'closed';
    service.ngOnDestroy();
    expect(mockCtx.close).not.toHaveBeenCalled();
  });
});
