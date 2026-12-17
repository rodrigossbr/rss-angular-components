import { MemoryStorageAdapter } from '../../adapters/memory-storage/memory-storage.adapter';
import { WebStorageAdapter } from '../../adapters/web-storage/web-storage.adapter';
import { StorageAdapter } from '../../models/storage-adapter.model';
import {
  StorageErrorContext,
  StorageErrorHandler,
  StorageServiceOptions,
} from '../../models/storage-service-options.model';
import { StorageType } from '../../models/storage-type.model';

const DEFAULT_ERROR_HANDLER: StorageErrorHandler = (
  error: unknown,
  context: StorageErrorContext,
): void => {
  console.error(`[rss-state-store] Storage ${context} error:`, error);
};

/**
 * Prefixed, SSR-safe JSON storage wrapper supporting pluggable `StorageAdapter`s
 * and configurable error handling.
 */
export class StorageService {
  private readonly adapter: StorageAdapter;
  private readonly prefix: string;
  private readonly onError: StorageErrorHandler;

  /**
   * @param prefix Non-empty namespace prefix prepended to every managed key (e.g., `'my-app'`).
   * @param storage Storage backend (`'session' | 'local' | 'memory'`) or a custom `StorageAdapter`.
   * @param options Optional error handler override.
   */
  public constructor(
    prefix: string,
    storage: StorageType | StorageAdapter = 'session',
    options?: StorageServiceOptions,
  ) {
    if (!prefix.trim()) {
      throw new Error('[rss-state-store] Storage prefix must be a non-empty string.');
    }
    this.prefix = prefix;
    this.adapter = StorageService.resolveAdapter(storage);
    this.onError = options?.onError ?? DEFAULT_ERROR_HANDLER;
  }

  /**
   * Resolves the full namespaced storage key (`prefix:key`).
   */
  public getFullKey(key: string): string {
    return `${this.prefix}:${key}`;
  }

  /**
   * Serializes as JSON and persists a value under the namespaced key.
   */
  public setItem(key: string, value: unknown): void {
    try {
      const fullKey = this.getFullKey(key);
      this.adapter.setItem(fullKey, JSON.stringify(value));
    } catch (error) {
      this.onError(error, 'write');
    }
  }

  /**
   * Retrieves and parses a JSON value from storage.
   * Returns `null` when the key does not exist or parsing fails.
   */
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
  public getItem<T = unknown>(key: string): T | null {
    try {
      const fullKey = this.getFullKey(key);
      const raw = this.adapter.getItem(fullKey);
      return raw !== null ? (JSON.parse(raw) as T) : null;
    } catch (error) {
      this.onError(error, 'read');
      return null;
    }
  }

  /**
   * Checks whether an exact entry exists for the given key.
   */
  public hasItem(key: string): boolean {
    try {
      return this.adapter.getItem(this.getFullKey(key)) !== null;
    } catch (error) {
      this.onError(error, 'read');
      return false;
    }
  }

  /**
   * Returns all keys in the underlying storage belonging strictly to this instance's prefix (`prefix:*`).
   */
  public getKeys(): string[] {
    try {
      const prefixWithSeparator = `${this.prefix}:`;
      return this.adapter.keys().filter((key) => key.startsWith(prefixWithSeparator));
    } catch (error) {
      this.onError(error, 'read');
      return [];
    }
  }

  /**
   * Removes a single namespaced item from storage.
   */
  public removeItem(key: string): void {
    try {
      this.adapter.removeItem(this.getFullKey(key));
    } catch (error) {
      this.onError(error, 'remove');
    }
  }

  /**
   * Removes all items strictly matching this instance's prefix (`prefix:*`).
   */
  public clear(): void {
    try {
      for (const key of this.getKeys()) {
        this.adapter.removeItem(key);
      }
    } catch (error) {
      this.onError(error, 'clear');
    }
  }

  private static resolveAdapter(storage: StorageType | StorageAdapter): StorageAdapter {
    if (typeof storage === 'string') {
      if (storage === 'memory') {
        return new MemoryStorageAdapter();
      }
      return WebStorageAdapter.createSafe(storage);
    }
    return storage;
  }
}
