import { RssI18nShape } from 'rss-i18n-translate';
import EnDemoDictionary from './en.i18n';
import PtDemoDictionary from './pt.i18n';
import RuntimePtDictionary from './runtime-pt.i18n';

type DemoI18nSchemaValues = RssI18nShape<ReturnType<PtDemoDictionary['getValues']>> &
  RssI18nShape<ReturnType<EnDemoDictionary['getValues']>> &
  RssI18nShape<ReturnType<RuntimePtDictionary['getValues']>>;

declare module 'rss-i18n-translate' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface RssI18nSchema extends DemoI18nSchemaValues {}
}
