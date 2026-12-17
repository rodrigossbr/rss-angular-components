import { StorageAdapter } from '../../models/storage-adapter.model';

/**
 * In-memory `StorageAdapter` backed by a `Map`.
 * Automatically used as an SSR fallback when `window` or Web Storage is unavailable,
 * or explicitly via `storage: 'memory'`.
 */
export class MemoryStorageAdapter implements StorageAdapter {
  private readonly store = new Map<string, string>();

  public getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  public setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  public removeItem(key: string): void {
    this.store.delete(key);
  }

  public keys(): string[] {
    return Array.from(this.store.keys());
  }

  public clear(): void {
    this.store.clear();
  }
}
