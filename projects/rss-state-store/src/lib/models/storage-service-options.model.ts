/**
 * Operation context where a persistence or cross-tab sync error occurred.
 */
export type StorageErrorContext = 'read' | 'write' | 'remove' | 'clear' | 'sync';

/**
 * Callback invoked when a storage or cross-tab sync error occurs.
 */
export type StorageErrorHandler = (error: unknown, context: StorageErrorContext) => void;

/**
 * Optional configuration for `StorageService`.
 */
export interface StorageServiceOptions {
  /** Custom error handler (defaults to `console.error`). */
  onError?: StorageErrorHandler;
}
