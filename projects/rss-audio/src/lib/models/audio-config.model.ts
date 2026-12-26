import { InjectionToken } from '@angular/core';

export type AudioStorageType = 'local' | 'session' | 'memory';

export interface AudioConfig {
  readonly storage: AudioStorageType;
  readonly storageKey: string;
  readonly syncTabs: boolean;
  readonly defaultMuted: boolean;
  readonly defaultVolume: number;
}

export interface AudioSettingsState {
  readonly isMuted: boolean;
  readonly volume: number;
}

export const DEFAULT_AUDIO_CONFIG: AudioConfig = {
  storage: 'local',
  storageKey: 'rss-audio:settings',
  syncTabs: true,
  defaultMuted: false,
  defaultVolume: 1,
};

export const RSS_AUDIO_CONFIG = new InjectionToken<Partial<AudioConfig>>('RSS_AUDIO_CONFIG');
