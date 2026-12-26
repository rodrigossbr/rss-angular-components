import { TestBed } from '@angular/core/testing';
import { RSS_AUDIO_CONFIG } from '../../models/audio-config.model';
import { provideRssAudio } from './provide-rss-audio';

describe('provideRssAudio', () => {
  it('should provide RSS_AUDIO_CONFIG with custom configuration', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRssAudio({
          storage: 'session',
          storageKey: 'app:audio',
          syncTabs: false,
          defaultMuted: true,
          defaultVolume: 0.75,
        }),
      ],
    });

    const config = TestBed.inject(RSS_AUDIO_CONFIG);
    expect(config).toEqual({
      storage: 'session',
      storageKey: 'app:audio',
      syncTabs: false,
      defaultMuted: true,
      defaultVolume: 0.75,
    });
  });
});
