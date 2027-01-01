import { RssI18nDictionary } from 'rss-i18n-translate';

export default class EnDemoDictionary implements RssI18nDictionary {
  public getValues() {
    return {
      demo: {
        pipeTitle: 'Reactively translated via | i18nTranslate pipe!',
        greeting: 'Hello, {{name}}! You have {{count}} new notifications.',
        description:
          'Loaded from a dedicated TypeScript class (locales/en.i18n.ts) implementing RssI18nDictionary.',
        notifications: {
          zero: 'You have no new notifications.',
          one: 'You have 1 new notification.',
          other: 'You have {{count}} new notifications.',
        },
      },
      nested: {
        status: 'Nested dictionaries automatically resolve via dot notation.',
      },
      fallback: {
        onlyEn: 'Fallback active: this key only exists in en.i18n.ts!',
      },
    } as const;
  }
}
