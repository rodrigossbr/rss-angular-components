import { DeepReadonly } from '../../models/deep-readonly.model';

/**
 * Internal static utility for safe deep cloning, recursive freezing, and plain-object detection.
 */
export class StateCloneUtil {
  /**
   * Deeply clones a value to isolate internal store state from external mutations.
   */
  public static clone<T>(value: T): T {
    if (value === null || typeof value !== 'object') {
      return value;
    }

    try {
      return structuredClone(value);
    } catch {
      return StateCloneUtil.fallbackClone(value);
    }
  }

  /**
   * Recursively freezes objects and arrays to prevent accidental runtime mutations.
   */
  public static deepFreeze<T>(value: T): DeepReadonly<T> {
    if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
      return value as DeepReadonly<T>;
    }

    Object.freeze(value);

    for (const key of Object.keys(value)) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== null && typeof prop === 'object') {
        StateCloneUtil.deepFreeze(prop);
      }
    }

    return value as DeepReadonly<T>;
  }

  /**
   * Returns `true` when `value` is a plain object (`{ ... }`), excluding `null`, arrays, dates, and class instances.
   */
  public static isPlainObject(value: unknown): value is Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return false;
    }
    const proto = Object.getPrototypeOf(value) as unknown;
    return proto === Object.prototype || proto === null;
  }

  private static fallbackClone<T>(value: T): T {
    if (Array.isArray(value)) {
      return value.map((item: unknown) => StateCloneUtil.clone(item)) as unknown as T;
    }
    if (StateCloneUtil.isPlainObject(value)) {
      const copy: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value)) {
        copy[k] = StateCloneUtil.clone(v);
      }
      return copy as unknown as T;
    }
    return value;
  }
}
