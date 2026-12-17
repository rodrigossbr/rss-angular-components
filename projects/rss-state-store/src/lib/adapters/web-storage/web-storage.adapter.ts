import { StorageAdapter } from '../../models/storage-adapter.model';
import { MemoryStorageAdapter } from '../memory-storage/memory-storage.adapter';

/**
 * Adapter for the browser Web Storage API (`localStorage` and `sessionStorage`)
 * with safe availability probing for SSR and restricted browsing environments.
 */
export class WebStorageAdapter implements StorageAdapter {
  private static readonly PROBE_KEY = '__rss_state_store_probe__';
  private readonly storage: Storage;

  public constructor(storage: Storage) {
    this.storage = storage;
  }

  public getItem(key: string): string | null {
    return this.storage.getItem(key);
  }

  public setItem(key: string, value: string): void {
    this.storage.setItem(key, value);
  }

  public removeItem(key: string): void {
    this.storage.removeItem(key);
  }

  public keys(): string[] {
    const result: string[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (key !== null) {
        result.push(key);
      }
    }
    return result;
  }

  public clear(): void {
    this.storage.clear();
  }

  /**
   * Returns a `WebStorageAdapter` if the requested native storage is accessible;
   * otherwise (SSR, `SecurityError`, or disabled storage) falls back to `MemoryStorageAdapter`.
   */
  public static createSafe(type: 'local' | 'session'): StorageAdapter {
    try {
      if (typeof window === 'undefined') {
        return new MemoryStorageAdapter();
      }
      const nativeStorage = type === 'local' ? window.localStorage : window.sessionStorage;
      nativeStorage.setItem(WebStorageAdapter.PROBE_KEY, '1');
      nativeStorage.removeItem(WebStorageAdapter.PROBE_KEY);
      return new WebStorageAdapter(nativeStorage);
    } catch {
      return new MemoryStorageAdapter();
    }
  }
}
