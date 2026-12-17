import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryStorageAdapter } from '../../adapters/memory-storage/memory-storage.adapter';
import { DeepReadonly } from '../../models/deep-readonly.model';
import {
  DEFAULT_STATE_STORE_TTL_MS,
  OptionStateStore,
} from '../../models/option-state-store.model';
import { StateStoreService } from './state-store.service';

interface TestState {
  username: string;
  theme: 'light' | 'dark';
  count: number;
  tags?: string[];
}

const PREFIX = 'test-app';
const KEY = 'user-state';

class ConfigurableTestStore extends StateStoreService<TestState> {
  // Declarado ANTES de `defaultUsername` para provar que `select()` é 100% lazy (ES2022)
  public readonly usernameSignal = this.select((state) => state.username);
  private readonly defaultUsername = 'Visitante';

  public constructor(options: OptionStateStore = {}) {
    super(PREFIX, KEY, options);
  }

  public override initialState(): TestState {
    return {
      username: this.defaultUsername,
      theme: 'light',
      count: 0,
      tags: ['default'],
    };
  }
}

class CustomParamsStore extends StateStoreService<TestState> {
  public constructor(prefix: string, key: string, options?: OptionStateStore) {
    super(prefix, key, options);
  }

  public override initialState(): TestState {
    return { username: 'X', theme: 'light', count: 0 };
  }
}

class PrimitiveCounterStore extends StateStoreService<number> {
  public constructor(options: OptionStateStore = {}) {
    super(PREFIX, 'counter', options);
  }

  public override initialState(): number {
    return 10;
  }
}

describe('StateStoreService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('deve inicializar com initialState (inclusive usando campos da subclasse ES2022) via Signal e Observable', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: ConfigurableTestStore, useFactory: () => new ConfigurableTestStore() }],
    });

    const store = TestBed.inject(ConfigurableTestStore);
    const expected: TestState = {
      username: 'Visitante',
      theme: 'light',
      count: 0,
      tags: ['default'],
    };

    expect(store.getState()).toEqual(expected);
    expect(store.state()).toEqual(expected);
    expect(store.usernameSignal()).toBe('Visitante');
    expect(await firstValueFrom(store.state$)).toEqual(expected);

    store.ngOnDestroy();
  });

  it('deve validar prefixKey, key e ttlMs no construtor e bloquear updatePartialState em primitivos', () => {
    expect(() => new CustomParamsStore('', 'k')).toThrow(
      '[rss-state-store] prefixKey must be a non-empty string.',
    );
    expect(() => new CustomParamsStore('p', '   ')).toThrow(
      '[rss-state-store] key must be a non-empty string.',
    );
    expect(() => new CustomParamsStore('p', 'k', { ttlMs: 0 })).toThrow(RangeError);
    expect(() => new CustomParamsStore('p', 'k', { ttlMs: -50 })).toThrow(RangeError);
    expect(() => new CustomParamsStore('p', 'k', { ttlMs: Number.POSITIVE_INFINITY })).toThrow(
      RangeError,
    );

    const counter = new PrimitiveCounterStore({ storage: 'memory' });
    expect(() => {
      counter.updatePartialState({} as Partial<number>);
    }).toThrow(TypeError);
  });

  it('deve carregar estado previamente persistido e mesclar campos novos do initialState automaticamente', () => {
    const adapter = new MemoryStorageAdapter();
    adapter.setItem(`${PREFIX}:${KEY}`, JSON.stringify({ username: 'Maria', theme: 'dark' }));

    const store = new ConfigurableTestStore({ storage: adapter });

    // `count` e `tags` vêm automaticamente do initialState
    expect(store.getState()).toEqual({
      username: 'Maria',
      theme: 'dark',
      count: 0,
      tags: ['default'],
    });
  });

  it('deve suportar atualização completa, parcial, funcional (update), reset e opções emit/persist', () => {
    const adapter = new MemoryStorageAdapter();
    const store = new ConfigurableTestStore({ storage: adapter });
    const emitted: DeepReadonly<TestState>[] = [];
    store.state$.subscribe((s) => emitted.push(s));

    // updateState usa TTL padrão de 7 dias (com envelope) quando ttlMs não é informado
    store.updateState({ username: 'Ana', theme: 'dark', count: 2, tags: ['vip'] });
    expect(store.state().username).toBe('Ana');
    const persistedRaw = adapter.getItem(`${PREFIX}:${KEY}`);
    expect(persistedRaw).toContain('"__rssTtl":true');
    expect(persistedRaw).toContain('"username":"Ana"');

    // Com ttlMs: null, grava JSON puro sem envelope
    const permanentAdapter = new MemoryStorageAdapter();
    const permanentStore = new ConfigurableTestStore({ storage: permanentAdapter, ttlMs: null });
    permanentStore.updateState({ username: 'Permanente', theme: 'dark', count: 1 });
    expect(permanentAdapter.getItem(`${PREFIX}:${KEY}`)).toBe(
      '{"username":"Permanente","theme":"dark","count":1}',
    );

    // updatePartialState
    store.updatePartialState({ count: 5 });
    expect(store.getState().count).toBe(5);
    expect(store.getState().username).toBe('Ana');

    // update funcional
    store.update((curr) => ({ ...curr, count: curr.count + 1 }));
    expect(store.getState().count).toBe(6);

    // emit: false e persist: false
    const countBeforeSilent = emitted.length;
    store.updatePartialState({ username: 'Silencioso' }, { emit: false, persist: false });
    expect(store.getState().username).toBe('Silencioso');
    expect(emitted.length).toBe(countBeforeSilent);
    expect(adapter.getItem(`${PREFIX}:${KEY}`)).not.toContain('Silencioso');

    // resetState deve restaurar o estado inicial (diferente do atual)
    store.resetState();
    expect(store.getState()).toEqual({
      username: 'Visitante',
      theme: 'light',
      count: 0,
      tags: ['default'],
    });
  });

  it('deve suportar select (Signal computado) e select$ (Observable com distinctUntilChanged)', () => {
    const store = new ConfigurableTestStore({ storage: 'memory' });
    const themeSignal = store.select((s) => s.theme);
    const themeEmissions: string[] = [];

    store.select$((s) => s.theme).subscribe((t) => themeEmissions.push(t));

    expect(themeSignal()).toBe('light');
    expect(themeEmissions).toEqual(['light']);

    // Alteração em outra propriedade não deve reemitir em select$
    store.updatePartialState({ count: 1 });
    expect(themeEmissions).toEqual(['light']);

    store.updatePartialState({ theme: 'dark' });
    expect(themeSignal()).toBe('dark');
    expect(themeEmissions).toEqual(['light', 'dark']);
  });

  it('deve manter getState() e state() válidos mesmo com initialEmit=false', () => {
    const store = new ConfigurableTestStore({ storage: 'memory', initialEmit: false });
    const received: DeepReadonly<TestState>[] = [];

    store.state$.subscribe((s) => received.push(s));
    expect(received).toEqual([]);
    expect(store.getState().username).toBe('Visitante');

    store.updatePartialState({ username: 'Pedro' });
    expect(received).toHaveLength(1);
    expect(received[0].username).toBe('Pedro');
    expect(received[0].theme).toBe('light');
  });

  it('deve preservar valores falsy válidos (ex.: 0) para estados primitivos', () => {
    const adapter = new MemoryStorageAdapter();
    const store1 = new PrimitiveCounterStore({ storage: adapter });
    store1.updateState(0);

    const store2 = new PrimitiveCounterStore({ storage: adapter });
    expect(store2.getState()).toBe(0);
  });

  it('deve congelar profundamente o estado em memória para evitar mutações acidentais', () => {
    const store = new ConfigurableTestStore({ storage: 'memory' });
    const snapshot = store.getState();

    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(Object.isFrozen(snapshot.tags)).toBe(true);
  });

  it('deve gerenciar chaves customizadas com correspondência exata (hasCustomKey) e remoção (removeCustomKey)', () => {
    const adapter = new MemoryStorageAdapter();
    const store = new ConfigurableTestStore({ storage: adapter });

    expect(store.getCustomKey()).toBe('');
    expect(store.hasCustomKey('')).toBe(false);

    store.setCustomKey('user-1');
    expect(store.getCustomKey()).toBe('user-1');
    store.updatePartialState({ username: 'Usuário 1' });

    // Verifica correspondência exata (evitando falso positivo de substring)
    expect(store.hasCustomKey('user-1')).toBe(true);
    expect(store.hasCustomKey('user')).toBe(false);

    store.setCustomKey('user-2');
    expect(store.getState().username).toBe('Visitante');
    store.updatePartialState({ username: 'Usuário 2' });

    // Voltar para user-1 recarrega estado salvo
    store.setCustomKey('user-1');
    expect(store.getState().username).toBe('Usuário 1');

    // Remover chave inativa não altera o estado atual
    store.removeCustomKey('user-2');
    expect(store.hasCustomKey('user-2')).toBe(false);
    expect(store.getState().username).toBe('Usuário 1');

    // Remover chave ativa restaura para initialState
    store.removeCustomKey('user-1');
    expect(store.hasCustomKey('user-1')).toBe(false);
    expect(store.getState().username).toBe('Visitante');

    // Remover chave vazia (default)
    store.setCustomKey('');
    store.updatePartialState({ username: 'DefaultUser' });
    expect(store.hasCustomKey('')).toBe(true);
    store.removeCustomKey('');
    expect(store.hasCustomKey('')).toBe(false);
  });

  it('deve limpar apenas a store (clearStore) ou apenas o prefixo (clearPrefix) sincronizando a memória', () => {
    const adapter = new MemoryStorageAdapter();
    adapter.setItem('other-app:item', '"keep"');
    adapter.setItem(`${PREFIX}:other-store`, '"remove-in-prefix"');

    const store = new ConfigurableTestStore({ storage: adapter });
    store.updatePartialState({ username: 'Temp' });

    store.clearStore({ emit: false });
    expect(store.getState().username).toBe('Visitante');
    expect(adapter.getItem(`${PREFIX}:${KEY}`)).toBeNull();
    expect(adapter.getItem(`${PREFIX}:other-store`)).toBe('"remove-in-prefix"');

    store.updatePartialState({ username: 'Temp2' });
    store.clearStore();
    expect(store.getState().username).toBe('Visitante');

    store.updatePartialState({ username: 'Temp3' });
    store.clearPrefix({ emit: false });
    expect(store.getState().username).toBe('Visitante');
    expect(adapter.getItem(`${PREFIX}:other-store`)).toBeNull();
    expect(adapter.getItem('other-app:item')).toBe('"keep"');

    store.updatePartialState({ username: 'Temp4' });
    store.clearPrefix();
    expect(store.getState().username).toBe('Visitante');
    expect(adapter.getItem('other-app:item')).toBe('"keep"');
  });

  it('deve expirar dados persistidos após ttlMs inclusive no hasCustomKey()', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    const adapter = new MemoryStorageAdapter();
    const writer = new ConfigurableTestStore({ storage: adapter, ttlMs: 5000 });
    writer.updatePartialState({ username: 'Temporário' });
    expect(writer.hasCustomKey('')).toBe(true);

    // Antes de expirar -> carrega normalmente
    vi.advanceTimersByTime(4000);
    const stillValid = new ConfigurableTestStore({ storage: adapter, ttlMs: 5000 });
    expect(stillValid.hasCustomKey('')).toBe(true);
    expect(stillValid.getState().username).toBe('Temporário');

    // Após expirar -> hasCustomKey purga e retorna false
    vi.advanceTimersByTime(2000);
    expect(stillValid.hasCustomKey('')).toBe(false);
    expect(adapter.getItem(`${PREFIX}:${KEY}`)).toBeNull();

    // Também verifica expiração padrão de 7 dias (DEFAULT_STATE_STORE_TTL_MS)
    const defaultTtlAdapter = new MemoryStorageAdapter();
    const defaultTtlStore = new ConfigurableTestStore({ storage: defaultTtlAdapter });
    defaultTtlStore.updatePartialState({ username: 'SeteDias' });
    vi.advanceTimersByTime(DEFAULT_STATE_STORE_TTL_MS - 1000);
    expect(new ConfigurableTestStore({ storage: defaultTtlAdapter }).getState().username).toBe(
      'SeteDias',
    );
    vi.advanceTimersByTime(2000);
    expect(new ConfigurableTestStore({ storage: defaultTtlAdapter }).getState().username).toBe(
      'Visitante',
    );
  });

  it('deve sincronizar alterações de outras abas quando syncTabs=true e remover listener no ngOnDestroy', () => {
    const store = new ConfigurableTestStore({ storage: 'local', syncTabs: true });
    expect(store.state().username).toBe('Visitante');

    // Evento vindo do sessionStorage deve ser ignorado
    window.dispatchEvent(
      new StorageEvent('storage', { key: `${PREFIX}:${KEY}`, storageArea: sessionStorage }),
    );
    expect(store.state().username).toBe('Visitante');

    // Evento de outra chave deve ser ignorado
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'other:key', storageArea: localStorage }),
    );
    expect(store.state().username).toBe('Visitante');

    // Simula gravação feita por outra aba na chave desta store
    localStorage.setItem(
      `${PREFIX}:${KEY}`,
      JSON.stringify({ username: 'OutraAba', theme: 'dark', count: 7 }),
    );
    window.dispatchEvent(
      new StorageEvent('storage', { key: `${PREFIX}:${KEY}`, storageArea: localStorage }),
    );
    expect(store.state().username).toBe('OutraAba');
    expect(store.state().theme).toBe('dark');

    // Evento com key=null (clear global em outra aba) restaura initialState
    localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: null, storageArea: localStorage }));
    expect(store.state().username).toBe('Visitante');

    // Erro durante sync é capturado por onError customizado e também pelo handler padrão
    const onError = vi.fn();
    const errorStore = new ConfigurableTestStore({ storage: 'local', syncTabs: true, onError });
    vi.spyOn(errorStore, 'initialState').mockImplementation(() => {
      throw new Error('sync-boom');
    });
    window.dispatchEvent(
      new StorageEvent('storage', { key: `${PREFIX}:${KEY}`, storageArea: localStorage }),
    );
    expect(onError).toHaveBeenCalledWith(expect.any(Error), 'sync');
    errorStore.ngOnDestroy();

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const defaultErrorStore = new ConfigurableTestStore({ storage: 'local', syncTabs: true });
    vi.spyOn(defaultErrorStore, 'initialState').mockImplementation(() => {
      throw new Error('default-sync-boom');
    });
    window.dispatchEvent(
      new StorageEvent('storage', { key: `${PREFIX}:${KEY}`, storageArea: localStorage }),
    );
    expect(consoleSpy).toHaveBeenCalledWith(
      '[rss-state-store] StateStore sync error:',
      expect.any(Error),
    );
    defaultErrorStore.ngOnDestroy();

    // Após ngOnDestroy, completa stream e não reage mais a eventos storage
    const completedSpy = vi.fn();
    store.state$.subscribe({ complete: completedSpy });
    store.ngOnDestroy();
    expect(completedSpy).toHaveBeenCalledTimes(1);

    localStorage.setItem(`${PREFIX}:${KEY}`, JSON.stringify({ username: 'PosDestroy' }));
    window.dispatchEvent(
      new StorageEvent('storage', { key: `${PREFIX}:${KEY}`, storageArea: localStorage }),
    );
    expect(store.getState().username).toBe('Visitante');
  });
});
