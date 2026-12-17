/**
 * Recursively marks object and array properties as `readonly`,
 * aligning compile-time types with runtime `deepFreeze()` immutability.
 */
export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends Date | RegExp | Map<unknown, unknown> | Set<unknown>
    ? T
    : T extends readonly (infer U)[]
      ? readonly DeepReadonly<U>[]
      : T extends object
        ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
        : T;
