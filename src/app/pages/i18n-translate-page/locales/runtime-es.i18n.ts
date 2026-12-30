import { RssI18nDictionary, RssI18nValues } from 'rss-i18n-translate';

export default class RuntimeEsDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      runtime: {
        banner: '¡Diccionario registrado dinámicamente en tiempo de ejecución!',
      },
    };
  }
}
