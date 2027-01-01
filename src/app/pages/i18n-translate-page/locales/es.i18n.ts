import { RssI18nDictionary, RssI18nShape } from 'rss-i18n-translate';
import PtDemoDictionary from './pt.i18n';

type DemoPtShape = RssI18nShape<ReturnType<PtDemoDictionary['getValues']>>;

export default class EsDemoDictionary implements RssI18nDictionary {
  public getValues(): DemoPtShape {
    return {
      demo: {
        pipeTitle: '¡Traducido reactivamente con el pipe | i18nTranslate!',
        greeting: '¡Hola, {{name}}! Tienes {{count}} notificaciones nuevas.',
        description:
          'Cargado bajo demanda desde una clase TypeScript (locales/es.i18n.ts) que implementa RssI18nDictionary.',
        notifications: {
          zero: 'No tienes notificaciones nuevas.',
          one: 'Tienes 1 notificación nueva.',
          other: 'Tienes {{count}} notificaciones nuevas.',
        },
      },
      nested: {
        status: 'Los diccionarios anidados se resuelven automáticamente con notación de punto.',
      },
    };
  }
}
