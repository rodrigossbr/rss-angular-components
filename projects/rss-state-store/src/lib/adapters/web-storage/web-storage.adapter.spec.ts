import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryStorageAdapter } from '../memory-storage/memory-storage.adapter';
import { WebStorageAdapter } from './web-storage.adapter';

describe('WebStorageAdapter', () => {
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('deve criar adaptador seguro para localStorage e sessionStorage no navegador', () => {
    const localAdapter = WebStorageAdapter.createSafe('local');
    const sessionAdapter = WebStorageAdapter.createSafe('session');

    expect(localAdapter).toBeInstanceOf(WebStorageAdapter);
    expect(sessionAdapter).toBeInstanceOf(WebStorageAdapter);

    localAdapter.setItem('k1', 'v1');
    expect(localAdapter.getItem('k1')).toBe('v1');
    expect(localAdapter.keys()).toContain('k1');

    localAdapter.removeItem('k1');
    expect(localAdapter.getItem('k1')).toBeNull();

    localAdapter.setItem('k2', 'v2');
    localAdapter.clear();
    expect(localAdapter.keys()).toEqual([]);
  });

  it('deve fazer fallback para MemoryStorageAdapter quando window não existe (SSR)', () => {
    vi.stubGlobal('window', undefined);

    const adapter = WebStorageAdapter.createSafe('local');
    expect(adapter).toBeInstanceOf(MemoryStorageAdapter);
  });

  it('deve fazer fallback para MemoryStorageAdapter quando storage lança SecurityError', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });

    const adapter = WebStorageAdapter.createSafe('session');
    expect(adapter).toBeInstanceOf(MemoryStorageAdapter);
  });

  it('deve ignorar entradas nulas ao iterar keys()', () => {
    const fakeStorage = {
      length: 2,
      key: (index: number) => (index === 0 ? 'valid-key' : null),
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
      clear: () => undefined,
    } as Storage;

    const adapter = new WebStorageAdapter(fakeStorage);
    expect(adapter.keys()).toEqual(['valid-key']);
  });
});
