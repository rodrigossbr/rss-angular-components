import { RssI18nDictionary } from 'rss-i18n-translate';

export default class RuntimePtDictionary implements RssI18nDictionary {
  public getValues() {
    return {
      runtime: {
        banner: 'Dicionário registrado dinamicamente em tempo de execução!',
      },
    } as const;
  }
}
