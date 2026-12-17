import { StorageAdapter } from './storage-adapter.model';
import { StorageErrorHandler } from './storage-service-options.model';
import { StorageType } from './storage-type.model';

/**
 * Default time-to-live (7 days in milliseconds) applied to persisted state
 * when `ttlMs` is not explicitly configured.
 */
export const DEFAULT_STATE_STORE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Configuration options for `StateStoreService`.
 */
export interface OptionStateStore {
  /**
   * Persistence backend used by this store: `'session'`, `'local'`, `'memory'`,
   * or a custom `StorageAdapter`.
   * @default 'session'
   */
  storage?: StorageType | StorageAdapter;

  /**
   * Whether `state$` should immediately emit the initial state upon first access.
   * Even when `false`, `state()` and `getState()` remain safely hydrated.
   * @default true
   */
  initialEmit?: boolean;

  /**
   * Time-to-live in milliseconds for persisted data, or `null` to disable expiration permanently.
   * Expired entries are automatically purged and replaced with `initialState()`.
   * @default DEFAULT_STATE_STORE_TTL_MS (7 days)
   */
  ttlMs?: number | null;

  /**
   * When `true` and using `localStorage`, listens to `window` `storage` events
   * to keep state synchronized across open browser tabs.
   * @default false
   */
  syncTabs?: boolean;

  /**
   * Custom callback invoked on storage or cross-tab sync errors.
   */
  onError?: StorageErrorHandler;
}
