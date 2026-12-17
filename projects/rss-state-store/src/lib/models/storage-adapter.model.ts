/**
 * Key-value storage abstraction.
 * Allows plugging in `localStorage`, `sessionStorage`, in-memory storage,
 * encrypted storage, or test mocks.
 */
export interface StorageAdapter {
  /** Retrieves the raw serialized value for the given key, or `null` if not found. */
  getItem(key: string): string | null;

  /** Persists a raw serialized value under the given key. */
  setItem(key: string, value: string): void;

  /** Removes the entry associated with the given key. */
  removeItem(key: string): void;

  /** Returns all keys currently stored in this adapter. */
  keys(): string[];

  /** Removes all entries stored in this adapter. */
  clear(): void;
}
