import { RssI18nIntegrityError } from '../errors/rss-i18n-integrity.error';
import { RssI18nDictionary, RssI18nDotKeys, RssI18nShape, RssI18nValues } from '../models';
import { RssI18nTranslateUtils } from './i18n-translate.utils';

class SampleClassDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      home: { title: 'RSS Class' },
    };
  }
}

class SampleStaticDictionary {
  public static getValues(): RssI18nValues {
    return {
      home: { title: 'RSS Static' },
    };
  }
}

describe('RssI18nTranslateUtils', () => {
  it('should classify dictionary constructors, static classes, instances, and lazy loaders', () => {
    const loader = (): Promise<{ default: typeof SampleClassDictionary }> =>
      Promise.resolve({ default: SampleClassDictionary });

    expect(RssI18nTranslateUtils.isDictionaryConstructor(SampleClassDictionary)).toBe(true);
    expect(RssI18nTranslateUtils.isStaticDictionary(SampleClassDictionary)).toBe(false);
    expect(RssI18nTranslateUtils.isDictionaryLoader(SampleClassDictionary)).toBe(false);

    expect(RssI18nTranslateUtils.isStaticDictionary(SampleStaticDictionary)).toBe(true);
    expect(RssI18nTranslateUtils.isDictionaryLoader(SampleStaticDictionary)).toBe(false);

    expect(RssI18nTranslateUtils.isDictionaryInstance(new SampleClassDictionary())).toBe(true);
    expect(RssI18nTranslateUtils.isDictionaryInstance({ home: 'x' })).toBe(false);

    expect(RssI18nTranslateUtils.isDictionaryLoader(loader)).toBe(true);
    expect(RssI18nTranslateUtils.isDictionaryConstructor('not-a-fn')).toBe(false);
  });

  it('should extract values from class, static class, instance, default export, named export, and plain object', () => {
    expect(RssI18nTranslateUtils.extractValues(SampleClassDictionary)).toEqual({
      home: { title: 'RSS Class' },
    });
    expect(RssI18nTranslateUtils.extractValues(SampleStaticDictionary)).toEqual({
      home: { title: 'RSS Static' },
    });
    expect(RssI18nTranslateUtils.extractValues(new SampleClassDictionary())).toEqual({
      home: { title: 'RSS Class' },
    });
    expect(RssI18nTranslateUtils.extractValues({ default: SampleClassDictionary })).toEqual({
      home: { title: 'RSS Class' },
    });
    expect(RssI18nTranslateUtils.extractValues({ SampleStaticDictionary })).toEqual({
      home: { title: 'RSS Static' },
    });
    expect(RssI18nTranslateUtils.extractValues({ flat: 'ok' })).toEqual({ flat: 'ok' });
    expect(RssI18nTranslateUtils.extractValues(null as unknown as RssI18nValues)).toEqual({});
  });

  it('should flatten nested and flat dictionaries cleanly', () => {
    const flat = RssI18nTranslateUtils.flattenValues({
      'home.title': 'RSS Arcade',
      hud: {
        score: 'Pontos: {{value}}',
        nested: {
          level: 'Fase {{n}}',
        },
      },
    });

    expect(flat).toEqual({
      'home.title': 'RSS Arcade',
      'hud.score': 'Pontos: {{value}}',
      'hud.nested.level': 'Fase {{n}}',
    });
  });

  it('should interpolate placeholders and preserve unknown tokens', () => {
    expect(RssI18nTranslateUtils.interpolate('Olá, {{name}}! Pontos: {{ score }}', { name: 'Ana', score: 42 })).toBe(
      'Olá, Ana! Pontos: 42',
    );
    expect(RssI18nTranslateUtils.interpolate('Sem params')).toBe('Sem params');
    expect(RssI18nTranslateUtils.interpolate('Faltando {{missing}}', { other: 1 })).toBe('Faltando {{missing}}');
  });

  it('should resolve supported languages by exact or primary subtag match', () => {
    expect(RssI18nTranslateUtils.resolveSupportedLang('', ['pt', 'en'])).toBeNull();
    expect(RssI18nTranslateUtils.resolveSupportedLang('   ', ['pt', 'en'])).toBeNull();
    expect(RssI18nTranslateUtils.resolveSupportedLang('fr', [])).toBe('fr');
    expect(RssI18nTranslateUtils.resolveSupportedLang('PT_br', ['pt-BR', 'en'])).toBe('pt-BR');
    expect(RssI18nTranslateUtils.resolveSupportedLang('pt-BR', ['pt', 'en'])).toBe('pt');
    expect(RssI18nTranslateUtils.resolveSupportedLang('de', ['pt', 'en'])).toBeNull();
  });

  it('should detect URL and browser languages safely and build normalized asset URLs', () => {
    expect(RssI18nTranslateUtils.detectUrlLang(null, 'lang', ['pt', 'en'])).toBeNull();
    expect(RssI18nTranslateUtils.detectUrlLang(document, null, ['pt', 'en'])).toBeNull();
    expect(RssI18nTranslateUtils.buildAssetUrl('i18n/', 'pt-BR')).toBe('i18n/pt-BR.json');
    expect(RssI18nTranslateUtils.buildAssetUrl('', 'en')).toBe('en.json');

    const languagesSpy = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['es-AR', 'pt-BR']);
    expect(RssI18nTranslateUtils.detectBrowserLang(['pt', 'en'])).toBe('pt');
    languagesSpy.mockReturnValue(['de-DE']);
    expect(RssI18nTranslateUtils.detectBrowserLang(['pt', 'en'])).toBeNull();
    languagesSpy.mockRestore();
  });

  it('should support compile-time dot-key extraction and dictionary shape parity helpers', () => {
    const ptValues = {
      home: { title: 'Início' },
      'hud.score': 'Pontos: {{value}}',
    } as const;

    const validKey: RssI18nDotKeys<typeof ptValues> = 'home.title';
    const flatKey: RssI18nDotKeys<typeof ptValues> = 'hud.score';
    const enValues: RssI18nShape<typeof ptValues> = {
      home: { title: 'Home' },
      'hud.score': 'Score: {{value}}',
    };

    expect(validKey).toBe('home.title');
    expect(flatKey).toBe('hud.score');
    expect(RssI18nTranslateUtils.flattenValues(ptValues)[validKey]).toBe('Início');
    expect(RssI18nTranslateUtils.flattenValues(enValues)).toEqual({
      'home.title': 'Home',
      'hud.score': 'Score: {{value}}',
    });
  });

  it('should validate dictionary integrity for missing keys, extra keys, and placeholder mismatches', () => {
    class CompletePt implements RssI18nDictionary {
      public getValues(): RssI18nValues {
        return {
          home: { title: 'Início', subtitle: 'Bem-vindo' },
          hud: { score: 'Pontos: {{value}} ({{player}})' },
        };
      }
    }

    class MatchingEn implements RssI18nDictionary {
      public getValues(): RssI18nValues {
        return {
          home: { title: 'Home', subtitle: 'Welcome' },
          hud: { score: 'Score: {{player}} - {{value}}' },
        };
      }
    }

    class BrokenEs implements RssI18nDictionary {
      public getValues(): RssI18nValues {
        return {
          home: { title: 'Inicio' },
          hud: { score: 'Puntos: {{puntos}}' },
          legacy: { orphan: 'Extra' },
        };
      }
    }

    const okReport = RssI18nTranslateUtils.validateDictionaries({ pt: CompletePt, en: MatchingEn }, 'pt');
    expect(okReport.valid).toBe(true);
    expect(okReport.issues).toEqual([]);
    expect(RssI18nTranslateUtils.formatIntegrityReport(okReport)).toContain('match reference "pt"');
    expect(() => {
      RssI18nTranslateUtils.assertIntegrity({ pt: CompletePt, en: MatchingEn });
    }).not.toThrow();

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let caught: unknown;
    try {
      RssI18nTranslateUtils.assertIntegrity({ pt: CompletePt, es: BrokenEs }, 'pt');
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(RssI18nIntegrityError);
    const integrityErr = caught as RssI18nIntegrityError;
    expect(integrityErr.name).toBe('RssI18nIntegrityError');
    expect(integrityErr.report.valid).toBe(false);
    expect(integrityErr.report.issues[0].missingKeys).toEqual(['home.subtitle']);
    expect(integrityErr.report.issues[0].extraKeys).toEqual(['legacy.orphan']);
    expect(integrityErr.report.issues[0].placeholderMismatches).toEqual([
      { key: 'hud.score', expected: ['player', 'value'], actual: ['puntos'] },
    ]);
    expect(integrityErr.message).toContain('missing 1 key(s): "home.subtitle"');
    expect(integrityErr.message).toContain('extra 1 key(s)');
    expect(integrityErr.message).toContain('placeholder mismatch on "hud.score"');
    expect(errorSpy).toHaveBeenCalledTimes(1);

    // Unknown reference language returns valid empty report safely
    const missingRef = RssI18nTranslateUtils.validateDictionaries({ pt: CompletePt }, 'de');
    expect(missingRef.valid).toBe(true);
  });

  it('should resolve plural categories and templates via Intl.PluralRules with safe fallbacks', () => {
    expect(RssI18nTranslateUtils.resolvePluralCategory(1, 'pt-BR')).toBe('one');
    expect(RssI18nTranslateUtils.resolvePluralCategory(5, 'pt-BR')).toBe('other');
    expect(RssI18nTranslateUtils.resolvePluralCategory(1, 'invalid___locale!!!')).toBe('one');
    expect(RssI18nTranslateUtils.resolvePluralCategory(3, 'invalid___locale!!!')).toBe('other');

    const withZero = {
      'inbox.zero': 'Nenhuma mensagem',
      'inbox.one': '1 mensagem',
      'inbox.other': '{{count}} mensagens',
    };
    expect(RssI18nTranslateUtils.resolvePluralTemplate(withZero, 'inbox', 0, 'pt-BR')).toBe(
      'Nenhuma mensagem',
    );
    expect(RssI18nTranslateUtils.resolvePluralTemplate(withZero, 'inbox', 1, 'pt-BR')).toBe(
      '1 mensagem',
    );
    expect(RssI18nTranslateUtils.resolvePluralTemplate(withZero, 'inbox', 7, 'pt-BR')).toBe(
      '{{count}} mensagens',
    );

    // Without .zero or .one, falls back to .other cleanly
    const onlyOther = { 'items.other': '{{count}} items' };
    expect(RssI18nTranslateUtils.resolvePluralTemplate(onlyOther, 'items', 0, 'en')).toBe(
      '{{count}} items',
    );
    expect(RssI18nTranslateUtils.resolvePluralTemplate(onlyOther, 'items', 1, 'en')).toBe(
      '{{count}} items',
    );
    expect(RssI18nTranslateUtils.resolvePluralTemplate(onlyOther, 'missing', 2, 'en')).toBeUndefined();

    // Compile-time check: RssI18nDotKeys exposes parent plural group key
    const pluralDict = {
      inbox: { zero: 'Zero', one: 'One', other: '{{count}} many' },
    } as const;
    const pluralParentKey: RssI18nDotKeys<typeof pluralDict> = 'inbox';
    expect(pluralParentKey).toBe('inbox');
    expect(RssI18nTranslateUtils.flattenValues(pluralDict)['inbox.zero']).toBe('Zero');
  });
});
