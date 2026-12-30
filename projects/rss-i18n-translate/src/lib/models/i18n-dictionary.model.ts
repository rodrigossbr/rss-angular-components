import { RssI18nValues } from './i18n-values.model';

/**
 * OOP contract implemented by per-language TypeScript dictionary classes.
 *
 * @example
 * ```ts
 * export default class PtDictionary implements RssI18nDictionary {
 *   public getValues(): RssI18nValues {
 *     return { home: { title: 'RSS Arcade' } };
 *   }
 * }
 * ```
 */
export interface RssI18nDictionary {
  getValues(): RssI18nValues;
}

/**
 * Alternative static-method dictionary class contract (`public static getValues(): RssI18nValues`).
 */
export interface RssI18nStaticDictionary {
  getValues(): RssI18nValues;
}

/** Class constructor that implements `RssI18nDictionary`. */
export type RssI18nDictionaryConstructor = new () => RssI18nDictionary;
