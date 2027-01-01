import { RssI18nDictionary } from 'rss-i18n-translate';

export default class PtDemoDictionary implements RssI18nDictionary {
  public getValues() {
    return {
      demo: {
        pipeTitle: 'Traduzido reativamente via pipe | i18nTranslate!',
        greeting: 'Olá, {{name}}! Você tem {{count}} novas notificações.',
        description:
          'Carregado de uma classe TypeScript dedicada (locales/pt.i18n.ts) implementando RssI18nDictionary.',
        notifications: {
          zero: 'Você não tem novas notificações.',
          one: 'Você tem 1 nova notificação.',
          other: 'Você tem {{count}} novas notificações.',
        },
      },
      nested: {
        status: 'Dicionários aninhados funcionam com notação de ponto automaticamente.',
      },
    } as const;
  }
}
