export interface AudioPlayOptions {
  /** Multiplies the sound volume by this factor (clamped to 0..1) on top of master volume. */
  readonly volume?: number;
  /** Custom timestamp in ms used to evaluate `throttleMs` (defaults to `Date.now()`). */
  readonly now?: number;
  /** Bypasses `throttleMs` for this invocation when true. */
  readonly force?: boolean;
}
