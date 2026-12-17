import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { MemoryStorageAdapter } from '../adapters/memory-storage/memory-storage.adapter';
import { StateStoreService } from '../services/state-store/state-store.service';
import { provideStateStoreConfig, RSS_STATE_STORE_CONFIG } from './state-store.providers';

interface Settings {
  theme: 'light' | 'dark';
}

@Injectable({ providedIn: 'root' })
class GlobalConfigStore extends StateStoreService<Settings> {
  public constructor() {
    super('global-app', 'settings');
  }

  public override initialState(): Settings {
    return { theme: 'light' };
  }
}

@Injectable({ providedIn: 'root' })
class OverrideStorageStore extends StateStoreService<Settings> {
  public constructor() {
    super('global-app', 'override', { storage: 'session' });
  }

  public override initialState(): Settings {
    return { theme: 'light' };
  }
}

describe('provideStateStoreConfig', () => {
  it('deve fornecer configuração global via DI e permitir sobrescrita por store', () => {
    const adapter = new MemoryStorageAdapter();
    const onError = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        provideStateStoreConfig({
          storage: adapter,
          initialEmit: true,
          ttlMs: null,
          syncTabs: false,
          onError,
        }),
      ],
    });

    const config = TestBed.inject(RSS_STATE_STORE_CONFIG);
    expect(config.storage).toBe(adapter);

    const store = TestBed.inject(GlobalConfigStore);
    store.updatePartialState({ theme: 'dark' });

    expect(adapter.getItem('global-app:settings')).toBe('{"theme":"dark"}');

    // Store com `storage: 'session'` explícito sobrescreve storage global
    const overrideStore = TestBed.inject(OverrideStorageStore);
    overrideStore.updatePartialState({ theme: 'dark' });
    expect(adapter.getItem('global-app:override')).toBeNull();
  });
});
