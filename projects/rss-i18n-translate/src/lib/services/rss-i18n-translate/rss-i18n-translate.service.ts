import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  effect,
  inject,
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  Signal,
  signal,
} from '@angular/core';
import { RssI18nIntegrityError } from '../../errors/rss-i18n-integrity.error';
import {
  DEFAULT_RSS_I18N_TRANSLATE_CONFIG,
  RSS_I18N_TRANSLATE_CONFIG,
  RssI18nDictionaryLoader,
  RssI18nDictionarySource,
  RssI18nIntegrityMode,
  RssI18nIntegrityReport,
  RssI18nKey,
  RssI18nParams,
  RssI18nTranslateConfig,
  RssI18nValues,
} from '../../models';
import { RssI18nTranslateUtils } from '../../utils/i18n-translate.utils';

@Injectable({
  providedIn: 'root',
})
export class RssI18nTranslateService implements OnDestroy {
  public readonly lang: Signal<string>;
  public readonly loading: Signal<boolean>;
  public readonly loadedLangs: Signal<readonly string[]>;
  public readonly ready: Signal<boolean>;
  public readonly supportedLangs: Signal<readonly string[]>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT, { optional: true });
  private readonly userConfig = inject(RSS_I18N_TRANSLATE_CONFIG, { optional: true });

  private readonly config: RssI18nTranslateConfig;
  private readonly catalogs = new Map<string, Record<string, string>>();
  private readonly lazyLoaders = new Map<string, RssI18nDictionaryLoader>();
  private readonly inFlightLoads = new Map<string, Promise<void>>();
  private readonly activeLangState = signal<string>('en');
  private readonly loadingCount = signal<number>(0);
  private readonly catalogVersion = signal<number>(0);
  private readonly loadedLangsState = signal<readonly string[]>([]);
  private storageListener: ((event: StorageEvent) => void) | null = null;

  public constructor() {
    this.lang = this.activeLangState.asReadonly();
    this.loading = computed<boolean>(() => this.loadingCount() > 0);
    this.loadedLangs = this.loadedLangsState.asReadonly();
    this.ready = computed<boolean>(() => {
      this.catalogVersion();
      return this.catalogs.has(this.activeLangState());
    });
    this.supportedLangs = computed<readonly string[]>(() => {
      this.catalogVersion();
      return this.resolveAvailableLangs();
    });

    this.config = {
      ...DEFAULT_RSS_I18N_TRANSLATE_CONFIG,
      ...this.userConfig,
    };

    if (this.config.dictionaries) {
      for (const [langCode, entry] of Object.entries(this.config.dictionaries)) {
        if (RssI18nTranslateUtils.isDictionaryLoader(entry)) {
          this.lazyLoaders.set(langCode, entry);
        } else {
          this.mergeCatalog(langCode, RssI18nTranslateUtils.extractValues(entry));
        }
      }
    }

    if (
      this.config.integrityCheck !== 'off' &&
      this.catalogs.size > 1 &&
      this.catalogs.has(this.config.defaultLang)
    ) {
      this.enforceIntegrity(this.config.integrityCheck);
    }

    const initialLang = this.resolveInitialLang();
    this.activeLangState.set(initialLang);

    effect(() => {
      const current = this.activeLangState();
      if (this.config.updateDocumentLang && this.document) {
        this.document.documentElement.lang = this.config.htmlLangMap?.[current] ?? current;
      }
    });

    this.attachStorageSync();
    void this.init();
  }

  public ngOnDestroy(): void {
    if (this.storageListener && this.isBrowser()) {
      window.removeEventListener('storage', this.storageListener);
      this.storageListener = null;
    }
  }

  public async init(): Promise<void> {
    const tasks: Promise<void>[] = [this.ensureLoaded(this.activeLangState())];
    const fallback = this.config.fallbackLang;
    if (fallback && fallback !== this.activeLangState()) {
      tasks.push(this.ensureLoaded(fallback));
    }
    await Promise.all(tasks);
  }

  public t(key: RssI18nKey, params?: RssI18nParams): string {
    // Subscribe to reactive signals so templates and computeds re-run on lang/catalog updates
    const currentLang = this.activeLangState();
    this.catalogVersion();

    const activeMatch = this.lookupTemplate(currentLang, key, params);
    if (activeMatch !== undefined) {
      return RssI18nTranslateUtils.interpolate(activeMatch, params);
    }

    const fallbackLang = this.config.fallbackLang;
    if (fallbackLang && fallbackLang !== currentLang) {
      const fallbackMatch = this.lookupTemplate(fallbackLang, key, params);
      if (fallbackMatch !== undefined) {
        return RssI18nTranslateUtils.interpolate(fallbackMatch, params);
      }
    }

    return key;
  }

  public select(key: RssI18nKey, params?: RssI18nParams): Signal<string> {
    return computed<string>(() => this.t(key, params));
  }

  public hasKey(key: RssI18nKey, lang?: string): boolean {
    this.catalogVersion();
    const target = lang ?? this.activeLangState();
    const catalog = this.catalogs.get(target);
    return (
      catalog !== undefined &&
      (Object.prototype.hasOwnProperty.call(catalog, key) ||
        Object.prototype.hasOwnProperty.call(catalog, `${key}.other`))
    );
  }

  public isLoaded(lang: string): boolean {
    this.catalogVersion();
    return this.catalogs.has(lang);
  }

  public registerDictionary(lang: string, dictionary: RssI18nDictionarySource): void {
    this.mergeCatalog(lang, RssI18nTranslateUtils.extractValues(dictionary));
  }

  public async setLang(lang: string): Promise<void> {
    const supported = this.resolveAvailableLangs();
    const resolved =
      supported.length > 0
        ? (RssI18nTranslateUtils.resolveSupportedLang(lang, supported) ?? lang)
        : lang;

    this.activeLangState.set(resolved);
    this.persistLang(resolved);
    this.syncUrlLangParam(resolved);
    await this.ensureLoaded(resolved);
  }

  public async nextLang(): Promise<void> {
    const list = this.resolveAvailableLangs();
    if (list.length < 2) {
      return;
    }
    const idx = list.indexOf(this.activeLangState());
    const next = list[(idx + 1) % list.length];
    await this.setLang(next);
  }

  public async toggleLang(langA?: string, langB?: string): Promise<void> {
    const list = this.resolveAvailableLangs();
    const first = langA ?? list.at(0) ?? this.config.defaultLang;
    const second = langB ?? list.at(1) ?? this.config.fallbackLang ?? first;
    const next = this.activeLangState() === first ? second : first;
    await this.setLang(next);
  }

  public async ensureLoaded(lang: string): Promise<void> {
    await this.ensureLoadedInternal(lang, true);
  }

  public async validateIntegrity(mode?: RssI18nIntegrityMode): Promise<RssI18nIntegrityReport> {
    const langs = this.resolveAvailableLangs();
    await Promise.all(langs.map((lang) => this.ensureLoadedInternal(lang, false)));
    const effectiveMode = mode ?? this.config.integrityCheck;
    return this.enforceIntegrity(effectiveMode);
  }

  public getLoadedDictionary(lang?: string): Readonly<Record<string, string>> {
    this.catalogVersion();
    const target = lang ?? this.activeLangState();
    return { ...(this.catalogs.get(target) ?? {}) };
  }

  private lookupTemplate(lang: string, key: string, params?: RssI18nParams): string | undefined {
    const catalog = this.catalogs.get(lang);
    if (!catalog) {
      return undefined;
    }
    if (Object.prototype.hasOwnProperty.call(catalog, key)) {
      return catalog[key];
    }
    const count = params?.['count'];
    if (typeof count === 'number' && Number.isFinite(count)) {
      const locale = this.config.htmlLangMap?.[lang] ?? lang;
      return RssI18nTranslateUtils.resolvePluralTemplate(catalog, key, count, locale);
    }
    return undefined;
  }

  private async ensureLoadedInternal(lang: string, runIntegrityCheck: boolean): Promise<void> {
    if (this.catalogs.has(lang)) {
      return;
    }

    const existing = this.inFlightLoads.get(lang);
    if (existing) {
      return existing;
    }

    const promise = this.loadLanguageInternal(lang, runIntegrityCheck).finally(() => {
      this.inFlightLoads.delete(lang);
    });
    this.inFlightLoads.set(lang, promise);
    return promise;
  }

  private async loadLanguageInternal(lang: string, runIntegrityCheck: boolean): Promise<void> {
    this.loadingCount.update((count) => count + 1);
    let loaded = false;
    try {
      const lazyLoader = this.lazyLoaders.get(lang);
      if (lazyLoader) {
        const mod = await lazyLoader();
        this.mergeCatalog(lang, RssI18nTranslateUtils.extractValues(mod));
        loaded = true;
      } else if (this.config.loader) {
        const mod = await this.config.loader(lang);
        this.mergeCatalog(lang, RssI18nTranslateUtils.extractValues(mod));
        loaded = true;
      } else if (
        this.config.basePath !== null &&
        this.config.basePath !== undefined &&
        this.isBrowser() &&
        typeof fetch === 'function'
      ) {
        const url = RssI18nTranslateUtils.buildAssetUrl(this.config.basePath, lang);
        const response = await fetch(url);
        if (response.ok) {
          const json = (await response.json()) as RssI18nValues;
          this.mergeCatalog(lang, json);
          loaded = true;
        }
      }
    } catch {
      // Fail safely on network or parse errors so UI falls back to fallbackLang/key
    } finally {
      this.loadingCount.update((count) => Math.max(0, count - 1));
    }

    if (
      loaded &&
      runIntegrityCheck &&
      this.config.integrityCheck !== 'off' &&
      this.catalogs.size > 1 &&
      this.catalogs.has(this.config.defaultLang)
    ) {
      this.enforceIntegrity(this.config.integrityCheck);
    }
  }

  private enforceIntegrity(mode: RssI18nIntegrityMode): RssI18nIntegrityReport {
    const report = RssI18nTranslateUtils.validateFlatCatalogs(
      this.catalogs,
      this.config.defaultLang,
    );
    if (!report.valid) {
      const message = RssI18nTranslateUtils.formatIntegrityReport(report);
      if (mode === 'warn') {
        console.warn(message);
      } else if (mode === 'error') {
        console.error(message);
        throw new RssI18nIntegrityError(report, message);
      }
    }
    return report;
  }

  private mergeCatalog(lang: string, values: RssI18nValues): void {
    const flat = RssI18nTranslateUtils.flattenValues(values);
    const current = this.catalogs.get(lang) ?? {};
    this.catalogs.set(lang, { ...current, ...flat });
    this.loadedLangsState.set(Array.from(this.catalogs.keys()));
    this.catalogVersion.update((v) => v + 1);
  }

  private resolveAvailableLangs(): readonly string[] {
    if (this.config.supportedLangs && this.config.supportedLangs.length > 0) {
      return this.config.supportedLangs;
    }
    const set = new Set<string>([this.config.defaultLang]);
    if (this.config.fallbackLang) {
      set.add(this.config.fallbackLang);
    }
    if (this.config.dictionaries) {
      Object.keys(this.config.dictionaries).forEach((k) => set.add(k));
    }
    Array.from(this.catalogs.keys()).forEach((k) => set.add(k));
    return Array.from(set);
  }

  private resolveInitialLang(): string {
    const supported = this.resolveAvailableLangs();

    // 1. Explicit URL param (e.g. ?lang=en) takes highest priority
    const urlLang = RssI18nTranslateUtils.detectUrlLang(
      this.document,
      this.config.urlParam,
      supported,
    );
    if (urlLang) {
      this.persistLang(urlLang);
      return urlLang;
    }

    // 2. Stored user preference
    const stored = this.readStoredLang();
    if (stored) {
      const matched = RssI18nTranslateUtils.resolveSupportedLang(stored, supported);
      if (matched) {
        return matched;
      }
    }

    // 3. Browser language
    if (this.config.detectBrowserLang) {
      const browserLang = RssI18nTranslateUtils.detectBrowserLang(supported);
      if (browserLang) {
        return browserLang;
      }
    }

    // 4. Default language
    return this.config.defaultLang;
  }

  private getStorage(): Storage | null {
    if (!this.isBrowser() || this.config.storage === 'memory') {
      return null;
    }
    try {
      return this.config.storage === 'session' ? window.sessionStorage : window.localStorage;
    } catch {
      return null;
    }
  }

  private readStoredLang(): string | null {
    const storage = this.getStorage();
    if (!storage) {
      return null;
    }
    try {
      return storage.getItem(this.config.storageKey);
    } catch {
      return null;
    }
  }

  private persistLang(lang: string): void {
    const storage = this.getStorage();
    if (!storage) {
      return;
    }
    try {
      storage.setItem(this.config.storageKey, lang);
    } catch {
      // Ignore quota / private browsing errors
    }
  }

  private syncUrlLangParam(lang: string): void {
    if (!this.config.urlParam || !this.document) {
      return;
    }
    const win = this.document.defaultView;
    if (!win) {
      return;
    }
    try {
      const url = new URL(win.location.href);
      if (url.searchParams.has(this.config.urlParam)) {
        url.searchParams.set(this.config.urlParam, lang);
        win.history.replaceState(win.history.state, '', url.toString());
      }
    } catch {
      // Ignore invalid URL environments
    }
  }

  private attachStorageSync(): void {
    if (!this.config.syncTabs || this.config.storage !== 'local' || !this.isBrowser()) {
      return;
    }
    this.storageListener = (event: StorageEvent): void => {
      if (event.key !== this.config.storageKey || !event.newValue) {
        return;
      }
      const supported = this.resolveAvailableLangs();
      const matched = RssI18nTranslateUtils.resolveSupportedLang(event.newValue, supported);
      if (matched && matched !== this.activeLangState()) {
        this.activeLangState.set(matched);
        void this.ensureLoaded(matched);
      }
    };
    window.addEventListener('storage', this.storageListener);
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId) && typeof window !== 'undefined';
  }
}
