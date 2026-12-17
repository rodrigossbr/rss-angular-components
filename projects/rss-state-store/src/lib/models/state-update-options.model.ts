/**
 * Control flags for state update and reset operations.
 */
export interface StateUpdateOptions {
  /**
   * Whether the update should emit to `state$` subscribers.
   * @default true
   */
  emit?: boolean;

  /**
   * Whether the update should be persisted to the configured storage.
   * @default true
   */
  persist?: boolean;
}
