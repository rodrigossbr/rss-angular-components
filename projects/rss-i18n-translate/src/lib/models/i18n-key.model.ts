import { RssI18nPluralCategory } from './i18n-plural-category.model';

/**
 * Augment this interface in your application via `declare module '@rssbr/i18n-translate'`
 * to enable IDE autocomplete and compile-time validation on `| i18nTranslate`, `t()`, `select()`, and `hasKey()`.
 *
 * @example
 * ```ts
 * type AppI18nValues = ReturnType<PtDictionary['getValues']>;
 *
 * declare module '@rssbr/i18n-translate' {
 *   interface RssI18nSchema extends AppI18nValues {}
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface RssI18nSchema {}

type IsPluralGroup<T> = T extends Readonly<Record<string, string>>
  ? Exclude<keyof T & string, RssI18nPluralCategory> extends never
    ? keyof T extends never
      ? false
      : true
    : false
  : false;

/**
 * Recursively extracts all dot-notation translation keys from a dictionary object type.
 * Plural groups (`{ zero?, one, other, ... }`) expose both the group key (for `{ count }` pluralization)
 * and their leaf keys.
 */
export type RssI18nDotKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? Prefix extends ''
      ? K
      : `${Prefix}.${K}`
    : T[K] extends Readonly<Record<string, unknown>>
      ? IsPluralGroup<T[K]> extends true
        ?
            | (Prefix extends '' ? K : `${Prefix}.${K}`)
            | RssI18nDotKeys<T[K], Prefix extends '' ? K : `${Prefix}.${K}`>
        : RssI18nDotKeys<T[K], Prefix extends '' ? K : `${Prefix}.${K}`>
      : never;
}[keyof T & string];

/**
 * Active translation key type.
 * Resolves to `string` by default, or to the exact union of dot-notation keys when `RssI18nSchema` is augmented.
 */
export type RssI18nKey = keyof RssI18nSchema extends never
  ? string
  : RssI18nDotKeys<RssI18nSchema>;

/**
 * Converts a `const` dictionary return type into a structural shape with `string` leaf values,
 * useful to enforce that secondary language classes (`en.i18n.ts`, `es.i18n.ts`) translate every key.
 */
export type RssI18nShape<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : RssI18nShape<T[K]>;
};
