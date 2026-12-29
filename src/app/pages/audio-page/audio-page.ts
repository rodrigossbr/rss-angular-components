import { NgOptimizedImage, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AudioPlayerService,
  AudioPresetName,
  AudioSettingsService,
  SynthSound,
} from 'rss-audio';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

interface PresetCard {
  readonly name: AudioPresetName;
  readonly label: string;
  readonly category: 'UI' | 'Arcade';
}

type LastAudioEvent =
  | { readonly kind: 'none' }
  | { readonly kind: 'preset'; readonly name: string; readonly category: string }
  | {
      readonly kind: 'synth';
      readonly wave: OscillatorType;
      readonly startFreq: number;
      readonly endFreq: number;
    };

@Component({
  selector: 'app-audio-page',
  imports: [NgOptimizedImage, FormsModule, PercentPipe, CodeSnippet, JsonSection],
  templateUrl: './audio-page.html',
  styleUrl: './audio-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioPage {
  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly player = inject(AudioPlayerService);
  protected readonly settings = inject(AudioSettingsService);

  private readonly lastPlayedEvent = signal<LastAudioEvent>({ kind: 'none' });
  protected readonly lastPlayed = computed<string>(() => {
    const t = this.i18n.t().audio;
    const evt = this.lastPlayedEvent();
    if (evt.kind === 'preset') {
      return `${t.presetPlayedPrefix} "${evt.name}" (${evt.category})`;
    }
    if (evt.kind === 'synth') {
      return `${t.customSynthPlayed} (${evt.wave}, ${evt.startFreq}Hz → ${evt.endFreq}Hz)`;
    }
    return t.initialLastPlayed;
  });

  protected readonly waveType = signal<OscillatorType>('triangle');
  protected readonly startFreq = signal<number>(520);
  protected readonly endFreq = signal<number>(260);
  protected readonly duration = signal<number>(0.18);

  protected readonly presets: readonly PresetCard[] = [
    { name: 'click', label: 'Click', category: 'UI' },
    { name: 'pop', label: 'Pop', category: 'UI' },
    { name: 'success', label: 'Success', category: 'UI' },
    { name: 'warning', label: 'Warning', category: 'UI' },
    { name: 'error', label: 'Error', category: 'UI' },
    { name: 'notification', label: 'Notification', category: 'UI' },
    { name: 'coin', label: 'Coin', category: 'Arcade' },
    { name: 'laser', label: 'Laser', category: 'Arcade' },
    { name: 'explosion', label: 'Explosion', category: 'Arcade' },
    { name: 'levelUp', label: 'Level Up', category: 'Arcade' },
  ];

  protected readonly oscillatorTypes: readonly OscillatorType[] = [
    'sine',
    'triangle',
    'square',
    'sawtooth',
  ];

  protected readonly providerCode = `import { ApplicationConfig } from '@angular/core';
import { provideRssAudio } from '@rssbr/audio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssAudio({
      storage: 'local',
      storageKey: 'my-app:audio',
      syncTabs: true,
      defaultVolume: 0.85,
    }),
  ],
};`;

  protected readonly customServiceCode = `import { Injectable } from '@angular/core';
import { AUDIO_PRESETS, AudioDefinitions, AudioService } from '@rssbr/audio';

export type GameSound = 'shoot' | 'explode' | 'lowFuel' | 'theme';

@Injectable({ providedIn: 'root' })
export class GameAudioService extends AudioService<GameSound> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<GameSound> {
    return {
      actions: [
        { action: 'shoot', synth: AUDIO_PRESETS.laser },
        { action: 'explode', synth: AUDIO_PRESETS.explosion },
        { action: 'lowFuel', synth: AUDIO_PRESETS.warning, throttleMs: 900 },
        { action: 'theme', path: 'assets/sounds/theme.ogg', volume: 0.5, loop: true },
      ],
    };
  }
}`;

  protected playPreset(preset: PresetCard): void {
    this.player.play(preset.name);
    this.lastPlayedEvent.set({
      kind: 'preset',
      name: preset.name,
      category: preset.category,
    });
  }

  protected playCustomSynth(): void {
    const sound: SynthSound = {
      tones: [
        {
          type: this.waveType(),
          frequency: this.startFreq(),
          endFrequency: this.endFreq(),
          duration: this.duration(),
          volume: 0.2,
        },
      ],
    };
    this.player.playSynth(sound);
    this.lastPlayedEvent.set({
      kind: 'synth',
      wave: this.waveType(),
      startFreq: this.startFreq(),
      endFreq: this.endFreq(),
    });
  }

  protected onVolumeChange(value: number): void {
    this.player.setVolume(value);
  }
}
