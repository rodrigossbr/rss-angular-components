/**
 * Built-in storage backends supported by `@rssbr/state-store`.
 * - `'session'`: `sessionStorage` with automatic in-memory fallback in SSR/restricted browsers.
 * - `'local'`: `localStorage` with automatic in-memory fallback in SSR/restricted browsers.
 * - `'memory'`: in-memory `Map` storage (volatile; ideal for tests or sensitive ephemeral state).
 */
export type StorageType = 'session' | 'local' | 'memory';
