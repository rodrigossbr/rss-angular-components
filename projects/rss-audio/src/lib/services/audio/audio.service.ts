import { isPlatformBrowser } from '@angular/common';
import { effect, inject, Injectable, OnDestroy, PLATFORM_ID, Signal } from '@angular/core';
import { AudioAction, AudioDefinitions } from '../../models/audio-action.model';
import { AudioPlayOptions } from '../../models/audio-play-options.model';
import { SynthSound } from '../../models/synth-sound.model';
import { AudioSettingsService } from '../audio-settings/audio-settings.service';

interface WebkitWindow {
  webkitAudioContext?: typeof AudioContext;
}

interface RegisteredHtmlAudio {
  readonly element: HTMLAudioElement;
  readonly baseVolume: number;
}

const MIN_RAMP_VALUE = 0.001;

@Injectable()
export abstract class AudioService<T extends string> implements OnDestroy {
  public readonly isMuted: Signal<boolean>;
  public readonly volume: Signal<number>;

  protected readonly settings = inject(AudioSettingsService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sounds = new Map<T, RegisteredHtmlAudio>();
  private readonly actions: Partial<Record<T, AudioAction<T>>> = {};
  private readonly lastPlayedAt: Partial<Record<T, number>> = {};
  private audioContext: AudioContext | null = null;

  protected constructor() {
    this.isMuted = this.settings.isMuted;
    this.volume = this.settings.volume;

    this.loadSounds();

    effect(() => {
      const muted = this.isMuted();
      const masterVolume = this.volume();

      if (muted) {
        this.stopAllSounds();
        return;
      }

      this.syncFileVolumes(masterVolume);
    });
  }

  public audioDefinitions(): AudioDefinitions<T> {
    return { actions: [] };
  }

  public ngOnDestroy(): void {
    this.stopAllSounds();
    this.closeAudioContext();
  }

  public registerAction(action: AudioAction<T>): void {
    this.actions[action.action] = action;
    if (!('path' in action)) {
      this.sounds.delete(action.action);
      return;
    }

    if (!this.isBrowser() || typeof Audio === 'undefined') {
      return;
    }

    const baseVolume = this.clampUnit(action.volume ?? 1);
    const audio = new Audio(action.path);
    audio.loop = action.loop ?? false;
    audio.volume = baseVolume * this.volume();
    this.sounds.set(action.action, { element: audio, baseVolume });
  }

  public play(keyAction: T, options?: AudioPlayOptions): void {
    if (this.isMuted() || !this.isBrowser()) {
      return;
    }

    const action = this.actions[keyAction];
    if (!action) {
      return;
    }

    if (action.throttleMs !== undefined && action.throttleMs > 0 && !options?.force) {
      const now = options?.now ?? Date.now();
      const previous = this.lastPlayedAt[keyAction];
      if (previous !== undefined && now - previous < action.throttleMs) {
        return;
      }
      this.lastPlayedAt[keyAction] = now;
    }

    this.playAction(action, options?.volume);
  }

  public playSynth(sound: SynthSound, volumeScale = 1): void {
    if (this.isMuted() || !this.isBrowser()) {
      return;
    }

    const effectiveScale = this.clampUnit(volumeScale) * this.volume();
    if (effectiveScale <= 0) {
      return;
    }

    const context = this.getOrCreateAudioContext();
    if (!context) {
      return;
    }

    if (context.state === 'suspended') {
      void context.resume().catch(() => undefined);
    }

    sound.tones?.forEach((tone) => {
      const start = context.currentTime + (tone.delay ?? 0);
      const end = start + tone.duration;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const peakVolume = Math.max(MIN_RAMP_VALUE, this.clampUnit(tone.volume) * effectiveScale);

      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(tone.frequency, start);
      if (tone.endFrequency !== undefined) {
        oscillator.frequency.exponentialRampToValueAtTime(
          Math.max(MIN_RAMP_VALUE, tone.endFrequency),
          end,
        );
      }

      gain.gain.setValueAtTime(peakVolume, start);
      gain.gain.exponentialRampToValueAtTime(MIN_RAMP_VALUE, end);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end);
    });

    if (sound.noise) {
      const { duration, volume, filterFrequency, endFilterFrequency, delay } = sound.noise;
      const start = context.currentTime + (delay ?? 0);
      const end = start + duration;
      const sampleCount = Math.max(1, Math.floor(context.sampleRate * duration));
      const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index++) {
        data[index] = Math.random() * 2 - 1;
      }

      const source = context.createBufferSource();
      source.buffer = buffer;

      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFrequency, start);
      if (endFilterFrequency !== undefined) {
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(MIN_RAMP_VALUE, endFilterFrequency),
          end,
        );
      }

      const gain = context.createGain();
      const peakVolume = Math.max(MIN_RAMP_VALUE, this.clampUnit(volume) * effectiveScale);
      gain.gain.setValueAtTime(peakVolume, start);
      gain.gain.exponentialRampToValueAtTime(MIN_RAMP_VALUE, end);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      source.start(start);
      source.stop(end);
    }
  }

  public stop(keyAction?: T): void {
    if (keyAction !== undefined) {
      const sound = this.sounds.get(keyAction);
      if (sound) {
        sound.element.pause();
        sound.element.currentTime = 0;
      }
      return;
    }

    this.stopAllSounds();
  }

  public toggleMute(): void {
    this.settings.toggleMute();
  }

  public setMuted(isMuted: boolean): void {
    this.settings.setMuted(isMuted);
  }

  public setVolume(volume: number): void {
    this.settings.setVolume(volume);
  }

  public resetThrottle(keyAction?: T): void {
    if (keyAction !== undefined) {
      this.lastPlayedAt[keyAction] = undefined;
      return;
    }

    (Object.keys(this.lastPlayedAt) as T[]).forEach((key) => {
      this.lastPlayedAt[key] = undefined;
    });
  }

  protected playAction(action: AudioAction<T>, volumeOverride?: number): void {
    if ('path' in action) {
      const sound = this.sounds.get(action.action);
      if (!sound) {
        return;
      }

      const overrideScale = volumeOverride !== undefined ? this.clampUnit(volumeOverride) : 1;
      sound.element.volume = this.clampUnit(sound.baseVolume * overrideScale * this.volume());
      sound.element.currentTime = 0;

      const playResult = sound.element.play() as Promise<void> | undefined;
      void playResult?.catch(() => undefined);
      return;
    }

    this.playSynth(action.synth, volumeOverride ?? 1);
  }

  protected stopAllSounds(): void {
    this.sounds.forEach(({ element }) => {
      element.pause();
      element.currentTime = 0;
    });
  }

  private loadSounds(): void {
    const { actions } = this.audioDefinitions();
    actions.forEach((action) => {
      this.registerAction(action);
    });
  }

  private syncFileVolumes(masterVolume: number): void {
    this.sounds.forEach(({ element, baseVolume }) => {
      element.volume = this.clampUnit(baseVolume * masterVolume);
    });
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId) && typeof window !== 'undefined';
  }

  private getOrCreateAudioContext(): AudioContext | null {
    if (this.audioContext) {
      return this.audioContext;
    }

    const AudioCtxCtor: typeof AudioContext | undefined =
      typeof window.AudioContext === 'function'
        ? window.AudioContext
        : (window as unknown as WebkitWindow).webkitAudioContext;

    if (!AudioCtxCtor) {
      return null;
    }

    try {
      this.audioContext = new AudioCtxCtor();
      return this.audioContext;
    } catch {
      return null;
    }
  }

  private closeAudioContext(): void {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      void this.audioContext.close().catch(() => undefined);
    }
    this.audioContext = null;
  }

  private clampUnit(value: number): number {
    if (!Number.isFinite(value)) {
      return 1;
    }
    return Math.min(1, Math.max(0, value));
  }
}
