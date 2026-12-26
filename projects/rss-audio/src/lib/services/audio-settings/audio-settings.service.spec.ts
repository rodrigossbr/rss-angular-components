import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { provideRssAudio } from '../../providers/audio-providers/provide-rss-audio';
import { AudioSettingsService } from './audio-settings.service';

describe('AudioSettingsService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should initialize with default settings and persist updates to localStorage', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(AudioSettingsService);

    expect(service.isMuted()).toBe(false);
    expect(service.volume()).toBe(1);
    expect(service.state()).toEqual({ isMuted: false, volume: 1 });

    service.toggleMute();
    expect(service.isMuted()).toBe(true);
    expect(localStorage.getItem('rss-audio:settings')).toBe(
      JSON.stringify({ isMuted: true, volume: 1 }),
    );

    service.setVolume(0.45);
    expect(service.volume()).toBe(0.45);

    service.setVolume(-2);
    expect(service.volume()).toBe(0);

    service.setVolume(5);
    expect(service.volume()).toBe(1);

    service.setVolume(Number.NaN);
    expect(service.volume()).toBe(1);

    service.reset();
    expect(service.state()).toEqual({ isMuted: false, volume: 1 });
    expect(localStorage.getItem('rss-audio:settings')).toBeNull();
    service.ngOnDestroy();
  });

  it('should hydrate persisted state and handle malformed payloads safely', () => {
    localStorage.setItem('custom:audio', JSON.stringify({ isMuted: true, volume: 0.6 }));

    TestBed.configureTestingModule({
      providers: [provideRssAudio({ storageKey: 'custom:audio', storage: 'local' })],
    });
    const service = TestBed.inject(AudioSettingsService);

    expect(service.isMuted()).toBe(true);
    expect(service.volume()).toBe(0.6);
    service.ngOnDestroy();

    TestBed.resetTestingModule();
    localStorage.setItem('custom:audio', '{invalid-json');
    TestBed.configureTestingModule({
      providers: [
        provideRssAudio({ storageKey: 'custom:audio', defaultMuted: false, defaultVolume: 0.8 }),
      ],
    });
    const fallbackService = TestBed.inject(AudioSettingsService);
    expect(fallbackService.state()).toEqual({ isMuted: false, volume: 0.8 });
    fallbackService.ngOnDestroy();

    TestBed.resetTestingModule();
    localStorage.setItem('custom:audio', JSON.stringify('primitive-not-object'));
    TestBed.configureTestingModule({
      providers: [provideRssAudio({ storageKey: 'custom:audio', defaultVolume: 0.7 })],
    });
    const primitiveService = TestBed.inject(AudioSettingsService);
    expect(primitiveService.state()).toEqual({ isMuted: false, volume: 0.7 });
    primitiveService.ngOnDestroy();
  });

  it('should support sessionStorage and memory storage modes', () => {
    TestBed.configureTestingModule({
      providers: [provideRssAudio({ storage: 'session', storageKey: 'session:audio' })],
    });
    const sessionService = TestBed.inject(AudioSettingsService);
    sessionService.setMuted(true);
    expect(sessionStorage.getItem('session:audio')).toContain('"isMuted":true');
    sessionService.ngOnDestroy();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRssAudio({ storage: 'memory', defaultMuted: true, defaultVolume: 0.5 })],
    });
    const memoryService = TestBed.inject(AudioSettingsService);
    expect(memoryService.state()).toEqual({ isMuted: true, volume: 0.5 });
    memoryService.setVolume(0.25);
    expect(memoryService.volume()).toBe(0.25);
    memoryService.reset();
    expect(memoryService.state()).toEqual({ isMuted: true, volume: 0.5 });
    memoryService.ngOnDestroy();
  });

  it('should sync changes across browser tabs via storage event', () => {
    TestBed.configureTestingModule({
      providers: [provideRssAudio({ storage: 'local', storageKey: 'sync:audio', syncTabs: true })],
    });
    const service = TestBed.inject(AudioSettingsService);

    window.dispatchEvent(new StorageEvent('storage', { key: 'other-key', newValue: '{}' }));
    expect(service.isMuted()).toBe(false);

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'sync:audio',
        newValue: JSON.stringify({ isMuted: true, volume: 0.3 }),
      }),
    );
    expect(service.state()).toEqual({ isMuted: true, volume: 0.3 });

    window.dispatchEvent(new StorageEvent('storage', { key: 'sync:audio', newValue: null }));
    expect(service.state()).toEqual({ isMuted: false, volume: 1 });

    service.setMuted(true);
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'sync:audio', newValue: 'not-valid-json' }),
    );
    expect(service.state()).toEqual({ isMuted: false, volume: 1 });

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'sync:audio',
        newValue: JSON.stringify({ isMuted: 'wrong', volume: 'wrong' }),
      }),
    );
    expect(service.state()).toEqual({ isMuted: false, volume: 1 });

    service.ngOnDestroy();
  });

  it('should work safely under SSR (server platform) and storage errors', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const ssrService = TestBed.inject(AudioSettingsService);
    expect(ssrService.state()).toEqual({ isMuted: false, volume: 1 });
    ssrService.toggleMute();
    expect(ssrService.isMuted()).toBe(true);
    ssrService.reset();
    ssrService.ngOnDestroy();

    TestBed.resetTestingModule();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('AccessDenied');
    });

    TestBed.configureTestingModule({});
    const errorService = TestBed.inject(AudioSettingsService);
    expect(() => {
      errorService.setVolume(0.5);
      errorService.reset();
    }).not.toThrow();
    errorService.ngOnDestroy();

    TestBed.resetTestingModule();
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    TestBed.configureTestingModule({});
    const blockedStorageService = TestBed.inject(AudioSettingsService);
    expect(blockedStorageService.state()).toEqual({ isMuted: false, volume: 1 });
    blockedStorageService.setMuted(true);
    expect(blockedStorageService.isMuted()).toBe(true);
    blockedStorageService.ngOnDestroy();
  });
});
