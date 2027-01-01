import { RssI18nIntegrityError } from '../errors/rss-i18n-integrity.error';
import {
  RssI18nDictionary,
  RssI18nDictionaryConstructor,
  RssI18nDictionaryEntry,
  RssI18nDictionaryLoader,
  RssI18nDictionaryModule,
  RssI18nDictionarySource,
  RssI18nIntegrityIssue,
  RssI18nIntegrityReport,
  RssI18nParams,
  RssI18nPlaceholderMismatch,
  RssI18nPluralCategory,
  RssI18nStaticDictionary,
  RssI18nValues,
} from '../models';

export class RssI18nTranslateUtils {
  private static readonly PARAM_PATTERN = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
  private static readonly PLURAL_RULES_CACHE = new Map<string, Intl.PluralRules>();

  public static isStaticDictionary(value: unknown): value is RssI18nStaticDictionary {
    return (
      typeof value === 'function' &&
      typeof (value as { readonly getValues?: unknown }).getValues === 'function'
    );
  }

  public static isDictionaryConstructor(value: unknown): value is RssI18nDictionaryConstructor {
    if (typeof value !== 'function') {
      return false;
    }
    const proto: unknown = (value as { readonly prototype?: unknown }).prototype;
    return (
      typeof proto === 'object' &&
      proto !== null &&
      typeof (proto as { readonly getValues?: unknown }).getValues === 'function'
    );
  }

  public static isDictionaryInstance(value: unknown): value is RssI18nDictionary {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as { readonly getValues?: unknown }).getValues === 'function'
    );
  }

  public static isDictionaryLoader(entry: RssI18nDictionaryEntry): entry is RssI18nDictionaryLoader {
    return (
      typeof entry === 'function' &&
      !RssI18nTranslateUtils.isStaticDictionary(entry) &&
      !RssI18nTranslateUtils.isDictionaryConstructor(entry)
    );
  }

  public static extractValues(source: RssI18nDictionaryModule): RssI18nValues {
    if (RssI18nTranslateUtils.isStaticDictionary(source)) {
      return source.getValues();
    }
    if (RssI18nTranslateUtils.isDictionaryConstructor(source)) {
      return new source().getValues();
    }
    if (RssI18nTranslateUtils.isDictionaryInstance(source)) {
      return source.getValues();
    }

    if (RssI18nTranslateUtils.isPlainRecord(source)) {
      const defaultExport = (source as { readonly default?: unknown }).default;
      if (defaultExport !== undefined) {
        return RssI18nTranslateUtils.extractValues(defaultExport as RssI18nDictionaryModule);
      }

      // Support ES module namespace with a named dictionary class export (e.g. `export class EnDictionary`)
      for (const exported of Object.values(source)) {
        if (
          RssI18nTranslateUtils.isStaticDictionary(exported) ||
          RssI18nTranslateUtils.isDictionaryConstructor(exported) ||
          RssI18nTranslateUtils.isDictionaryInstance(exported)
        ) {
          return RssI18nTranslateUtils.extractValues(exported);
        }
      }

      return source as RssI18nValues;
    }

    return {};
  }

  public static flattenValues(source: RssI18nValues, prefix = ''): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [rawKey, value] of Object.entries(source)) {
      const fullKey = prefix ? `${prefix}.${rawKey}` : rawKey;
      if (typeof value === 'string') {
        result[fullKey] = value;
      } else if (RssI18nTranslateUtils.isPlainRecord(value)) {
        Object.assign(result, RssI18nTranslateUtils.flattenValues(value, fullKey));
      }
    }
    return result;
  }

  public static interpolate(template: string, params?: RssI18nParams): string {
    if (!params) {
      return template;
    }
    return template.replace(RssI18nTranslateUtils.PARAM_PATTERN, (match, key: string) => {
      if (Object.prototype.hasOwnProperty.call(params, key)) {
        return String(params[key]);
      }
      return match;
    });
  }

  public static resolvePluralCategory(count: number, lang: string): RssI18nPluralCategory {
    const locale = lang.trim().replace(/_/g, '-') || 'en';
    try {
      let rules = RssI18nTranslateUtils.PLURAL_RULES_CACHE.get(locale);
      if (!rules) {
        rules = new Intl.PluralRules(locale);
        RssI18nTranslateUtils.PLURAL_RULES_CACHE.set(locale, rules);
      }
      return rules.select(count);
    } catch {
      return Math.abs(count) === 1 ? 'one' : 'other';
    }
  }

  public static resolvePluralTemplate(
    catalog: Readonly<Record<string, string>>,
    key: string,
    count: number,
    lang: string,
  ): string | undefined {
    if (count === 0) {
      const zeroKey = `${key}.zero`;
      if (Object.prototype.hasOwnProperty.call(catalog, zeroKey)) {
        return catalog[zeroKey];
      }
    }

    const category = RssI18nTranslateUtils.resolvePluralCategory(count, lang);
    const categoryKey = `${key}.${category}`;
    if (Object.prototype.hasOwnProperty.call(catalog, categoryKey)) {
      return catalog[categoryKey];
    }

    const otherKey = `${key}.other`;
    if (Object.prototype.hasOwnProperty.call(catalog, otherKey)) {
      return catalog[otherKey];
    }

    return undefined;
  }

  public static resolveSupportedLang(
    raw: string | null | undefined,
    supportedLangs: readonly string[],
  ): string | null {
    if (!raw) {
      return null;
    }
    const normalized = raw.trim().toLowerCase().replace(/_/g, '-');
    if (!normalized) {
      return null;
    }
    if (supportedLangs.length === 0) {
      return raw.trim();
    }

    // 1. Exact match (case-insensitive)
    for (const candidate of supportedLangs) {
      if (candidate.toLowerCase().replace(/_/g, '-') === normalized) {
        return candidate;
      }
    }

    // 2. Primary language prefix match (e.g. 'pt-BR' -> 'pt' or 'pt' -> 'pt-BR')
    const base = normalized.split('-')[0];
    for (const candidate of supportedLangs) {
      const candidateBase = candidate.toLowerCase().replace(/_/g, '-').split('-')[0];
      if (candidateBase === base) {
        return candidate;
      }
    }

    return null;
  }

  public static detectUrlLang(
    doc: Document | null,
    paramName: string | null,
    supportedLangs: readonly string[],
  ): string | null {
    if (!doc || !paramName) {
      return null;
    }
    const search = doc.defaultView?.location.search ?? '';
    if (!search) {
      return null;
    }
    const raw = new URLSearchParams(search).get(paramName);
    return RssI18nTranslateUtils.resolveSupportedLang(raw, supportedLangs);
  }

  public static detectBrowserLang(supportedLangs: readonly string[]): string | null {
    if (typeof navigator === 'undefined') {
      return null;
    }
    const nav = navigator as Partial<Navigator>;
    const navLanguages = nav.languages;
    const candidates: readonly string[] =
      navLanguages && navLanguages.length > 0
        ? navLanguages
        : nav.language
          ? [nav.language]
          : [];

    for (const candidate of candidates) {
      const match = RssI18nTranslateUtils.resolveSupportedLang(candidate, supportedLangs);
      if (match) {
        return match;
      }
    }
    return null;
  }

  public static buildAssetUrl(basePath: string, lang: string): string {
    const cleanBase = basePath.replace(/\/+$/, '');
    const safeLang = encodeURIComponent(lang);
    return cleanBase ? `${cleanBase}/${safeLang}.json` : `${safeLang}.json`;
  }

  public static extractPlaceholders(template: string): readonly string[] {
    const found = new Set<string>();
    for (const match of template.matchAll(RssI18nTranslateUtils.PARAM_PATTERN)) {
      const token = match[1];
      if (token) {
        found.add(token);
      }
    }
    return Array.from(found).sort();
  }

  public static validateDictionaries(
    dictionaries: Readonly<Record<string, RssI18nDictionarySource>>,
    referenceLang?: string,
  ): RssI18nIntegrityReport {
    const catalogs = new Map<string, Record<string, string>>();
    for (const [lang, source] of Object.entries(dictionaries)) {
      const values = RssI18nTranslateUtils.extractValues(source);
      catalogs.set(lang, RssI18nTranslateUtils.flattenValues(values));
    }
    const resolvedRef = referenceLang ?? Object.keys(dictionaries).at(0) ?? '';
    return RssI18nTranslateUtils.validateFlatCatalogs(catalogs, resolvedRef);
  }

  public static validateFlatCatalogs(
    catalogs: ReadonlyMap<string, Readonly<Record<string, string>>>,
    referenceLang: string,
  ): RssI18nIntegrityReport {
    const checkedLangs = Array.from(catalogs.keys());
    const referenceCatalog = catalogs.get(referenceLang);
    if (!referenceCatalog) {
      return {
        valid: true,
        referenceLang,
        checkedLangs,
        issues: [],
      };
    }

    const referenceKeys = Object.keys(referenceCatalog);
    const referenceKeySet = new Set<string>(referenceKeys);
    const issues: RssI18nIntegrityIssue[] = [];

    for (const [lang, catalog] of catalogs.entries()) {
      if (lang === referenceLang) {
        continue;
      }

      const missingKeys: string[] = [];
      const extraKeys: string[] = [];
      const placeholderMismatches: RssI18nPlaceholderMismatch[] = [];

      for (const key of referenceKeys) {
        if (!Object.prototype.hasOwnProperty.call(catalog, key)) {
          missingKeys.push(key);
          continue;
        }
        const targetVal = catalog[key];
        const expectedParams = RssI18nTranslateUtils.extractPlaceholders(referenceCatalog[key]);
        const actualParams = RssI18nTranslateUtils.extractPlaceholders(targetVal);
        if (
          expectedParams.length !== actualParams.length ||
          expectedParams.some((param, idx) => param !== actualParams[idx])
        ) {
          placeholderMismatches.push({
            key,
            expected: expectedParams,
            actual: actualParams,
          });
        }
      }

      for (const key of Object.keys(catalog)) {
        if (!referenceKeySet.has(key)) {
          extraKeys.push(key);
        }
      }

      if (missingKeys.length > 0 || extraKeys.length > 0 || placeholderMismatches.length > 0) {
        issues.push({
          lang,
          missingKeys: missingKeys.sort(),
          extraKeys: extraKeys.sort(),
          placeholderMismatches,
        });
      }
    }

    return {
      valid: issues.length === 0,
      referenceLang,
      checkedLangs,
      issues,
    };
  }

  public static formatIntegrityReport(report: RssI18nIntegrityReport): string {
    if (report.valid) {
      return `[@rssbr/i18n-translate] All ${report.checkedLangs.length} dictionary(ies) match reference "${report.referenceLang}".`;
    }

    const lines: string[] = [
      `[@rssbr/i18n-translate] Dictionary integrity check failed (reference: "${report.referenceLang}"):`,
    ];

    for (const issue of report.issues) {
      if (issue.missingKeys.length > 0) {
        const list = issue.missingKeys.map((k) => `"${k}"`).join(', ');
        lines.push(`  • "${issue.lang}" — missing ${issue.missingKeys.length} key(s): ${list}`);
      }
      if (issue.extraKeys.length > 0) {
        const list = issue.extraKeys.map((k) => `"${k}"`).join(', ');
        lines.push(
          `  • "${issue.lang}" — extra ${issue.extraKeys.length} key(s) not in "${report.referenceLang}": ${list}`,
        );
      }
      for (const mismatch of issue.placeholderMismatches) {
        const expected = mismatch.expected.map((p) => `{{${p}}}`).join(', ') || 'none';
        const actual = mismatch.actual.map((p) => `{{${p}}}`).join(', ') || 'none';
        lines.push(
          `  • "${issue.lang}" — placeholder mismatch on "${mismatch.key}": expected [${expected}], got [${actual}]`,
        );
      }
    }

    return lines.join('\n');
  }

  public static assertIntegrity(
    dictionaries: Readonly<Record<string, RssI18nDictionarySource>>,
    referenceLang?: string,
  ): void {
    const report = RssI18nTranslateUtils.validateDictionaries(dictionaries, referenceLang);
    if (!report.valid) {
      const message = RssI18nTranslateUtils.formatIntegrityReport(report);
      console.error(message);
      throw new RssI18nIntegrityError(report, message);
    }
  }

  private static isPlainRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
