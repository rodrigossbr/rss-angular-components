import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RssI18nIntegrityError } from '../../errors/rss-i18n-integrity.error';
import { RssI18nDictionary, RssI18nValues } from '../../models';
import { provideRssI18nTranslate } from '../../providers/provide-rss-i18n-translate';
import { RssI18nTranslateService } from './rss-i18n-translate.service';

class PtDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      home: { title: 'Início' },
      hud: { score: 'Pontos: {{value}}' },
    };
  }
}

class EnDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      home: { title: 'Home' },
      hud: { score: 'Score: {{value}}' },
      onlyEn: 'English fallback',
    };
  }
}

class EsStaticDictionary {
  public static getValues(): RssI18nValues {
    return {
      home: { title: 'Inicio' },
    };
  }
}

describe('RssI18nTranslateService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('should load sync and lazy TypeScript dictionary classes, interpolate, fallback, and register dynamically', async () => {
    const enLoader = vi.fn().mockResolvedValue({ default: EnDictionary });
    const esLoader = vi.fn().mockResolvedValue({ EsStaticDictionary });

    TestBed.configureTestingModule({
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: 'en',
          supportedLangs: ['pt', 'en', 'es'],
          storage: 'local',
          storageKey: 'test:i18n-translate',
          detectBrowserLang: false,
          htmlLangMap: { pt: 'pt-BR', en: 'en', es: 'es' },
          dictionaries: {
            pt: PtDictionary,
            en: enLoader,
            es: esLoader,
          },
        }),
      ],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.init();
    TestBed.tick();

    expect(service.lang()).toBe('pt');
    expect(service.ready()).toBe(true);
    expect(service.loading()).toBe(false);
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(service.t('home.title')).toBe('Início');
    expect(service.t('hud.score', { value: 900 })).toBe('Pontos: 900');
    expect(service.t('onlyEn')).toBe('English fallback');
    expect(service.t('unknown.key')).toBe('unknown.key');
    expect(service.t('toString')).toBe('toString');
    expect(service.hasKey('constructor')).toBe(false);
    expect(service.hasKey('home.title')).toBe(true);
    expect(service.isLoaded('pt')).toBe(true);
    expect(service.isLoaded('en')).toBe(true);
    expect(service.isLoaded('es')).toBe(false);
    expect(esLoader).not.toHaveBeenCalled();

    const titleSig = service.select('home.title');
    expect(titleSig()).toBe('Início');

    // Concurrent ensureLoaded deduplicates loader calls
    await Promise.all([service.ensureLoaded('es'), service.ensureLoaded('es')]);
    expect(esLoader).toHaveBeenCalledTimes(1);

    await service.setLang('es');
    expect(service.lang()).toBe('es');
    expect(titleSig()).toBe('Inicio');
    expect(service.getLoadedDictionary('es')).toEqual({ 'home.title': 'Inicio' });

    // Cycle and toggle languages
    await service.nextLang();
    expect(service.lang()).toBe('pt');
    await service.toggleLang('pt', 'en');
    expect(service.lang()).toBe('en');
    await service.toggleLang('pt', 'en');
    expect(service.lang()).toBe('pt');

    // Runtime dictionary registration with class and plain object
    class FeatureDictionary implements RssI18nDictionary {
      public getValues(): RssI18nValues {
        return { extra: { badge: 'Novo!' } };
      }
    }
    service.registerDictionary('pt', FeatureDictionary);
    expect(service.t('extra.badge')).toBe('Novo!');
  });

  it('should read ?lang= query param, sync URL on switch, and sync across tabs via StorageEvent', async () => {
    window.history.replaceState(null, '', '/?lang=en');

    TestBed.configureTestingModule({
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: 'en',
          supportedLangs: ['pt', 'en'],
          storage: 'local',
          storageKey: 'test:url-sync',
          syncTabs: true,
          urlParam: 'lang',
          dictionaries: {
            pt: PtDictionary,
            en: EnDictionary,
          },
        }),
      ],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.init();
    expect(service.lang()).toBe('en');

    await service.setLang('pt');
    expect(window.location.search).toBe('?lang=pt');

    // Cross-tab update
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'test:url-sync', newValue: 'en' }),
    );
    expect(service.lang()).toBe('en');

    // Ignore unrelated storage key
    window.dispatchEvent(new StorageEvent('storage', { key: 'other', newValue: 'pt' }));
    expect(service.lang()).toBe('en');

    service.ngOnDestroy();
  });

  it('should support custom loader, optional HTTP basePath fetch, sessionStorage, and error recovery', async () => {
    sessionStorage.setItem('test:session', 'en');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ greeting: 'Hello from JSON' }),
      })
      .mockResolvedValueOnce({ ok: false })
      .mockRejectedValueOnce(new Error('network down'));
    vi.stubGlobal('fetch', fetchMock);

    TestBed.configureTestingModule({
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: 'en',
          basePath: 'assets/i18n',
          storage: 'session',
          storageKey: 'test:session',
          detectBrowserLang: false,
          urlParam: null,
          dictionaries: {
            pt: PtDictionary,
          },
        }),
      ],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.init();
    expect(service.lang()).toBe('en');
    expect(service.t('greeting')).toBe('Hello from JSON');

    // 404 and network error fail safely
    await service.ensureLoaded('fr');
    expect(service.isLoaded('fr')).toBe(false);
    await service.ensureLoaded('de');
    expect(service.isLoaded('de')).toBe(false);
  });

  it('should support custom loader function and be completely SSR-safe on server platform', async () => {
    const customLoader = vi.fn().mockResolvedValue(PtDictionary);

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: null,
          storage: 'memory',
          detectBrowserLang: false,
          updateDocumentLang: false,
          loader: customLoader,
        }),
      ],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.init();
    expect(service.lang()).toBe('pt');
    expect(service.t('home.title')).toBe('Início');
    expect(customLoader).toHaveBeenCalledWith('pt');

    // Single supported lang -> nextLang is a no-op
    await service.nextLang();
    expect(service.lang()).toBe('pt');
    service.ngOnDestroy();
  });

  it('should enforce dictionary integrity in error and warn modes for sync, lazy, and validateIntegrity()', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    // 1. Sync dictionaries with integrityCheck: 'error' throws immediately on startup
    TestBed.configureTestingModule({
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: null,
          storage: 'memory',
          detectBrowserLang: false,
          urlParam: null,
          integrityCheck: 'error',
          dictionaries: {
            pt: PtDictionary,
            es: EsStaticDictionary,
          },
        }),
      ],
    });
    expect(() => TestBed.inject(RssI18nTranslateService)).toThrow(RssI18nIntegrityError);
    expect(errorSpy).toHaveBeenCalled();

    // 2. Lazy dictionary with integrityCheck: 'warn' logs warning when loaded & validateIntegrity('error') throws
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: null,
          supportedLangs: ['pt', 'es'],
          storage: 'memory',
          detectBrowserLang: false,
          urlParam: null,
          integrityCheck: 'warn',
          dictionaries: {
            pt: PtDictionary,
            es: () => Promise.resolve({ EsStaticDictionary }),
          },
        }),
      ],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.ensureLoaded('es');
    expect(warnSpy).toHaveBeenCalled();

    const silentReport = await service.validateIntegrity('off');
    expect(silentReport.valid).toBe(false);
    expect(silentReport.issues[0].missingKeys).toEqual(['hud.score']);

    await expect(service.validateIntegrity('error')).rejects.toThrow(RssI18nIntegrityError);
  });

  it('should resolve pluralized keys with zero/one/other in active and fallback languages', async () => {
    class PluralPt implements RssI18nDictionary {
      public getValues(): RssI18nValues {
        return {
          notifications: {
            zero: 'Nenhuma notificação',
            one: 'Você tem 1 notificação',
            other: 'Você tem {{count}} notificações',
          },
        };
      }
    }

    class PluralEn implements RssI18nDictionary {
      public getValues(): RssI18nValues {
        return {
          notifications: {
            zero: 'No notifications',
            one: 'You have 1 notification',
            other: 'You have {{count}} notifications',
          },
          fallbackOnly: {
            one: '1 fallback item',
            other: '{{count}} fallback items',
          },
        };
      }
    }

    TestBed.configureTestingModule({
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          fallbackLang: 'en',
          supportedLangs: ['pt', 'en'],
          storage: 'memory',
          detectBrowserLang: false,
          urlParam: null,
          htmlLangMap: { pt: 'pt-BR', en: 'en' },
          dictionaries: { pt: PluralPt, en: PluralEn },
        }),
      ],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    expect(service.hasKey('notifications')).toBe(true);
    expect(service.t('notifications', { count: 0 })).toBe('Nenhuma notificação');
    expect(service.t('notifications', { count: 1 })).toBe('Você tem 1 notificação');
    expect(service.t('notifications', { count: 4 })).toBe('Você tem 4 notificações');
    expect(service.t('fallbackOnly', { count: 1 })).toBe('1 fallback item');
    expect(service.t('fallbackOnly', { count: 3 })).toBe('3 fallback items');

    await service.setLang('en');
    expect(service.t('notifications', { count: 0 })).toBe('No notifications');
    expect(service.t('notifications', { count: 1 })).toBe('You have 1 notification');
    expect(service.t('notifications', { count: 5 })).toBe('You have 5 notifications');
  });
});
