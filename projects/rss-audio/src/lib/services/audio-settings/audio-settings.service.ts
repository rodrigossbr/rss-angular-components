import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  inject,
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  Signal,
  signal,
} from '@angular/core';
import {
  AudioConfig,
  AudioSettingsState,
  DEFAULT_AUDIO_CONFIG,
  RSS_AUDIO_CONFIG,
} from '../../models/audio-config.model';

@Injectable({
  providedIn: 'root',
})
export class AudioSettingsService implements OnDestroy {
  public readonly state: Signal<AudioSettingsState>;
  public readonly isMuted: Signal<boolean>;
  public readonly volume: Signal<number>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly config: AudioConfig;
  private readonly _state = signal<AudioSettingsState>({
    isMuted: DEFAULT_AUDIO_CONFIG.defaultMuted,
    volume: DEFAULT_AUDIO_CONFIG.defaultVolume,
  });
  private storageListener: ((event: StorageEvent) => void) | null = null;

  public constructor() {
    const customConfig = inject(RSS_AUDIO_CONFIG, { optional: true });
    this.config = {
      ...DEFAULT_AUDIO_CONFIG,
      ...customConfig,
      defaultVolume: this.clampVolume(
        customConfig?.defaultVolume ?? DEFAULT_AUDIO_CONFIG.defaultVolume,
      ),
    };

    const initial = this.loadPersistedState();
    this._state.set(initial);

    this.state = this._state.asReadonly();
    this.isMuted = computed(() => this._state().isMuted);
    this.volume = computed(() => this._state().volume);

    this.setupCrossTabSync();
  }

  public ngOnDestroy(): void {
    if (this.storageListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('storage', this.storageListener);
      this.storageListener = null;
    }
  }

  public setMuted(isMuted: boolean): void {
    this.updateState({ ...this._state(), isMuted });
  }

  public toggleMute(): void {
    this.setMuted(!this._state().isMuted);
  }

  public setVolume(volume: number): void {
    this.updateState({ ...this._state(), volume: this.clampVolume(volume) });
  }

  public reset(): void {
    const defaults: AudioSettingsState = {
      isMuted: this.config.defaultMuted,
      volume: this.config.defaultVolume,
    };
    this._state.set(defaults);
    this.removePersistedState();
  }

  private updateState(next: AudioSettingsState): void {
    this._state.set(next);
    this.persistState(next);
  }

  private getStorage(): Storage | null {
    if (!isPlatformBrowser(this.platformId) || this.config.storage === 'memory') {
      return null;
    }

    try {
      return this.config.storage === 'session' ? window.sessionStorage : window.localStorage;
    } catch {
      return null;
    }
  }

  private loadPersistedState(): AudioSettingsState {
    const fallback: AudioSettingsState = {
      isMuted: this.config.defaultMuted,
      volume: this.config.defaultVolume,
    };

    const storage = this.getStorage();
    if (!storage) {
      return fallback;
    }

    try {
      const raw = storage.getItem(this.config.storageKey);
      if (!raw) {
        return fallback;
      }
      const parsed: unknown = JSON.parse(raw);
      return this.parseState(parsed, fallback);
    } catch {
      return fallback;
    }
  }

  private persistState(state: AudioSettingsState): void {
    const storage = this.getStorage();
    if (!storage) {
      return;
    }

    try {
      storage.setItem(this.config.storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private-mode write errors
    }
  }

  private removePersistedState(): void {
    const storage = this.getStorage();
    if (!storage) {
      return;
    }

    try {
      storage.removeItem(this.config.storageKey);
    } catch {
      // Ignore storage access errors
    }
  }

  private setupCrossTabSync(): void {
    if (
      !this.config.syncTabs ||
      this.config.storage !== 'local' ||
      !isPlatformBrowser(this.platformId)
    ) {
      return;
    }

    this.storageListener = (event: StorageEvent): void => {
      if (event.key !== this.config.storageKey) {
        return;
      }

      const fallback: AudioSettingsState = {
        isMuted: this.config.defaultMuted,
        volume: this.config.defaultVolume,
      };

      if (event.newValue === null) {
        this._state.set(fallback);
        return;
      }

      try {
        const parsed: unknown = JSON.parse(event.newValue);
        this._state.set(this.parseState(parsed, fallback));
      } catch {
        this._state.set(fallback);
      }
    };

    window.addEventListener('storage', this.storageListener);
  }

  private parseState(raw: unknown, fallback: AudioSettingsState): AudioSettingsState {
    if (typeof raw !== 'object' || raw === null) {
      return fallback;
    }

    const candidate = raw as Record<string, unknown>;
    const isMuted =
      typeof candidate['isMuted'] === 'boolean' ? candidate['isMuted'] : fallback.isMuted;
    const volume =
      typeof candidate['volume'] === 'number'
        ? this.clampVolume(candidate['volume'])
        : fallback.volume;

    return { isMuted, volume };
  }

  private clampVolume(value: number): number {
    if (!Number.isFinite(value)) {
      return 1;
    }
    return Math.min(1, Math.max(0, value));
  }
}
