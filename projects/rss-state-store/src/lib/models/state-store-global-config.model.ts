import { StorageAdapter } from './storage-adapter.model';
import { StorageErrorHandler } from './storage-service-options.model';
import { StorageType } from './storage-type.model';

/**
 * Global default configuration applied to all `StateStoreService` instances
 * created inside an Angular injection context. Individual store options override these defaults.
 */
export interface StateStoreGlobalConfig {
  /** Default storage mechanism (`'session'`, `'local'`, `'memory'`, or a custom `StorageAdapter`). */
  storage?: StorageType | StorageAdapter;

  /** Default `initialEmit` behavior for `state$`. */
  initialEmit?: boolean;

  /** Default TTL in milliseconds for persisted entries, or `null` to disable expiration globally. */
  ttlMs?: number | null;

  /** Default cross-tab synchronization flag for `localStorage` stores. */
  syncTabs?: boolean;

  /** Default error handler (e.g., Sentry/telemetry integration). */
  onError?: StorageErrorHandler;
}
