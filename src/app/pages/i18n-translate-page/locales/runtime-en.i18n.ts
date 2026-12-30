import { RssI18nDictionary, RssI18nValues } from 'rss-i18n-translate';

export default class RuntimeEnDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      runtime: {
        banner: 'Dictionary registered dynamically at runtime!',
      },
    };
  }
}
