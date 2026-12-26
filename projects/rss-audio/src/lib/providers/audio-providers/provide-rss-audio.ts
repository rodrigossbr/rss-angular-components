import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { AudioConfig, RSS_AUDIO_CONFIG } from '../../models/audio-config.model';

export function provideRssAudio(config: Partial<AudioConfig>): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: RSS_AUDIO_CONFIG,
      useValue: config,
    },
  ]);
}
