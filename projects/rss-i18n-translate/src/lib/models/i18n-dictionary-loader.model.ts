import {
  RssI18nDictionary,
  RssI18nDictionaryConstructor,
  RssI18nStaticDictionary,
} from './i18n-dictionary.model';
import { RssI18nValues } from './i18n-values.model';

/** Any supported dictionary source: class constructor, static class, instance, or plain key-value object. */
export type RssI18nDictionarySource =
  | RssI18nDictionaryConstructor
  | RssI18nStaticDictionary
  | RssI18nDictionary
  | RssI18nValues;

/** ES module wrapper returned by dynamic `import('./i18n/pt.i18n')` or a direct dictionary source. */
export type RssI18nDictionaryModule =
  | RssI18nDictionarySource
  | { readonly default: RssI18nDictionarySource }
  | Readonly<Record<string, unknown>>;

/** Lazy dynamic import or factory returning a dictionary source or ES module. */
export type RssI18nDictionaryLoader = () =>
  | Promise<RssI18nDictionaryModule>
  | RssI18nDictionaryModule;

/** Entry registered per language in `dictionaries`: a class/instance/object directly OR a lazy `() => import(...)` loader. */
export type RssI18nDictionaryEntry = RssI18nDictionarySource | RssI18nDictionaryLoader;

export type RssI18nCustomLoader = (
  lang: string,
) => Promise<RssI18nDictionaryModule> | RssI18nDictionaryModule;
