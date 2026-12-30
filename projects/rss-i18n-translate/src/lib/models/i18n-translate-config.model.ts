import { InjectionToken } from '@angular/core';
import { RssI18nCustomLoader, RssI18nDictionaryEntry } from './i18n-dictionary-loader.model';
import { RssI18nIntegrityMode } from './i18n-integrity-mode.model';

export type RssI18nStorageType = 'local' | 'session' | 'memory';

export interface RssI18nTranslateConfig {
  /** Default language when no URL param, stored preference, or browser match is found. */
  readonly defaultLang: string;
  /** Secondary language consulted when a key is missing in the active language. */
  readonly fallbackLang?: string | null;
  /** Explicit list of supported language codes (e.g. ['pt', 'en', 'es']). */
  readonly supportedLangs?: readonly string[];
  /**
   * Per-language dictionaries: accepts a `RssI18nDictionary` class directly or a lazy dynamic import
   * (e.g. `{ pt: PtDictionary, en: () => import('./i18n/en.i18n') }`).
   */
  readonly dictionaries?: Readonly<Record<string, RssI18nDictionaryEntry>>;
  /** Optional custom loader invoked for languages not listed in `dictionaries`. */
  readonly loader?: RssI18nCustomLoader;
  /** Optional base folder for HTTP JSON fetching (e.g. 'i18n' -> 'i18n/pt.json'). Disabled (`null`) by default. */
  readonly basePath?: string | null;
  /** Persistence backend for the user's selected language. */
  readonly storage: RssI18nStorageType;
  /** Storage key used when storage is 'local' or 'session'. */
  readonly storageKey: string;
  /** Synchronizes active language across browser tabs via StorageEvent. */
  readonly syncTabs: boolean;
  /** Query parameter name read on init and kept in sync when present (e.g. '?lang=en'). Set null to disable. */
  readonly urlParam: string | null;
  /** Auto-detect initial language from `navigator.languages`. */
  readonly detectBrowserLang: boolean;
  /** Automatically updates `document.documentElement.lang` when the active language changes. */
  readonly updateDocumentLang: boolean;
  /** Optional mapping from short codes to BCP 47 `<html lang>` values (e.g. { pt: 'pt-BR' }). */
  readonly htmlLangMap?: Readonly<Record<string, string>>;
  /**
   * Controls runtime integrity verification comparing loaded dictionaries against `defaultLang`.
   * - `'off'`: disabled (default)
   * - `'warn'`: logs missing/extra keys and placeholder mismatches with `console.warn`
   * - `'error'`: logs with `console.error` and throws `RssI18nIntegrityError`
   */
  readonly integrityCheck: RssI18nIntegrityMode;
}

export const DEFAULT_RSS_I18N_TRANSLATE_CONFIG: RssI18nTranslateConfig = {
  defaultLang: 'en',
  fallbackLang: 'en',
  basePath: null,
  storage: 'local',
  storageKey: 'rss-i18n-translate:lang',
  syncTabs: true,
  urlParam: 'lang',
  detectBrowserLang: true,
  updateDocumentLang: true,
  integrityCheck: 'off',
};

export const RSS_I18N_TRANSLATE_CONFIG = new InjectionToken<Partial<RssI18nTranslateConfig>>(
  'RSS_I18N_TRANSLATE_CONFIG',
);
