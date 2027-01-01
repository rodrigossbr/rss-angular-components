import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  RSS_I18N_TRANSLATE_CONFIG,
  RssI18nIntegrityReport,
  RssI18nTranslatePipe,
  RssI18nTranslateService,
  RssI18nTranslateUtils,
} from 'rss-i18n-translate';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import './locales/demo-i18n.schema';
import PtDemoDictionary from './locales/pt.i18n';
import RuntimeEnDictionary from './locales/runtime-en.i18n';
import RuntimeEsDictionary from './locales/runtime-es.i18n';
import RuntimePtDictionary from './locales/runtime-pt.i18n';

@Component({
  selector: 'app-i18n-translate-page',
  imports: [NgOptimizedImage, FormsModule, RssI18nTranslatePipe, CodeSnippet, JsonSection],
  providers: [
    {
      provide: RSS_I18N_TRANSLATE_CONFIG,
      useValue: {
        defaultLang: 'pt',
        fallbackLang: 'en',
        supportedLangs: ['pt', 'en', 'es'],
        storage: 'memory',
        syncTabs: false,
        urlParam: null,
        detectBrowserLang: false,
        updateDocumentLang: false,
        dictionaries: {
          pt: PtDemoDictionary,
          en: () => import('./locales/en.i18n'),
          es: () => import('./locales/es.i18n'),
        },
      },
    },
    RssI18nTranslateService,
  ],
  templateUrl: './i18n-translate-page.html',
  styleUrl: './i18n-translate-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class I18nTranslatePage {
  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly demoI18n = inject(RssI18nTranslateService);

  protected readonly userName = signal<string>('Rodrigo');
  protected readonly notificationCount = signal<number>(3);
  protected readonly pluralPresets: readonly number[] = [0, 1, 2, 5, 42];
  protected readonly customKeyRegistered = signal<boolean>(false);
  protected readonly integrityReport = signal<RssI18nIntegrityReport | null>(null);
  protected readonly selectedStatus = this.demoI18n.select('nested.status');
  protected readonly activePluralCategory = computed<string>(() => {
    const count = this.notificationCount();
    if (count === 0) {
      return 'zero';
    }
    return RssI18nTranslateUtils.resolvePluralCategory(count, this.demoI18n.lang());
  });
  protected readonly resolvedPluralKey = computed<string>(
    () => `demo.notifications.${this.activePluralCategory()}`,
  );
  protected readonly integritySummary = computed<string>(() => {
    const report = this.integrityReport();
    return report ? RssI18nTranslateUtils.formatIntegrityReport(report) : '';
  });

  protected readonly stateSnapshot = computed(() => ({
    activeLang: this.demoI18n.lang(),
    ready: this.demoI18n.ready(),
    loading: this.demoI18n.loading(),
    supportedLangs: this.demoI18n.supportedLangs(),
    loadedFiles: this.demoI18n.loadedLangs().map((l) => `locales/${l}.i18n.ts`),
    selectedSignalPreview: this.selectedStatus(),
    hasKeys: {
      'demo.notifications': this.demoI18n.hasKey('demo.notifications'),
      'runtime.banner': this.demoI18n.hasKey('runtime.banner'),
    },
    pluralResolution: {
      count: this.notificationCount(),
      category: this.activePluralCategory(),
      resolvedKey: this.resolvedPluralKey(),
      output: this.demoI18n.t('demo.notifications', { count: this.notificationCount() }),
    },
    loadedDictionary: this.demoI18n.getLoadedDictionary(),
    integrityReport: this.integrityReport(),
  }));

  protected readonly dictionaryClassSnippet = `// 1. Create one TypeScript class per language implementing RssI18nDictionary
// Supports nested objects, flat keys ('hud.score'), or static getValues()
// src/app/i18n/pt.i18n.ts
import { RssI18nDictionary } from '@rssbr/i18n-translate';

export default class PtDictionary implements RssI18nDictionary {
  public getValues() {
    return {
      home: { title: 'RSS Arcade' },
      'hud.score': 'Pontos: {{value}}', // Flat dot-keys work seamlessly too!
      notifications: {
        zero: 'Você não tem novas notificações.',
        one: 'Você tem 1 nova notificação.',
        other: 'Você tem {{count}} novas notificações.',
      },
    } as const;
  }
}

// Alternative: static class without instantiation
// export default class PtStaticDictionary {
//   public static getValues() { return { home: { title: 'RSS Arcade' } } as const; }
// }

// Optional: enable IDE autocomplete & compile-time key checks on | i18nTranslate, t(), select() & hasKey()
type AppI18nValues = ReturnType<PtDictionary['getValues']>;

declare module '@rssbr/i18n-translate' {
  interface RssI18nSchema extends AppI18nValues {}
}

// src/app/i18n/en.i18n.ts (RssI18nShape enforces every key from PtDictionary!)
import { RssI18nDictionary, RssI18nShape } from '@rssbr/i18n-translate';
import PtDictionary from './pt.i18n';

export default class EnDictionary implements RssI18nDictionary {
  public getValues(): RssI18nShape<ReturnType<PtDictionary['getValues']>> {
    return {
      home: { title: 'RSS Arcade' },
      'hud.score': 'Score: {{value}}',
      notifications: {
        zero: 'You have no new notifications.',
        one: 'You have 1 new notification.',
        other: 'You have {{count}} new notifications.',
      },
    };
  }
}`;

  protected readonly providerSnippet = `// 2. Register in app.config.ts (sync class, lazy chunks, persistence, URL param & tab sync)
import { ApplicationConfig } from '@angular/core';
import { provideRssI18nTranslate } from '@rssbr/i18n-translate';
import PtDictionary from './i18n/pt.i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssI18nTranslate({
      defaultLang: 'pt',
      fallbackLang: 'en',
      supportedLangs: ['pt', 'en', 'es'],
      storage: 'local',                       // 'local' | 'session' | 'memory'
      storageKey: 'my-app:lang',              // Custom Web Storage key
      syncTabs: true,                         // Sync language across browser tabs
      urlParam: 'lang',                       // Reads & updates ?lang=en (or null to disable)
      detectBrowserLang: true,                // Auto-detects navigator.languages
      updateDocumentLang: true,               // Syncs <html lang="...">
      htmlLangMap: { pt: 'pt-BR', en: 'en', es: 'es' },
      dictionaries: {
        pt: PtDictionary,                     // Instant sync class
        en: () => import('./i18n/en.i18n'),   // Lazy code-split chunk!
        es: () => import('./i18n/es.i18n'),   // Lazy code-split chunk!
      },
    }),
  ],
};`;

  protected readonly usageSnippet = `// 3. Use in components & HTML templates: pipe, t(), select(), hasKey(), setLang() & toggleLang()
import { Component, computed, inject, signal } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-greeting',
  imports: [RssI18nTranslatePipe],
  template: \`
    <!-- Ctrl+Space inside quotes autocompletes 'home.title' | 'hud.score' | 'notifications' -->
    <h1>{{ pageTitle() }}</h1>
    <p>{{ 'hud.score' | i18nTranslate: { value: score() } }}</p>
    <p>{{ 'notifications' | i18nTranslate: { count: unreadCount() } }}</p>

    <button (click)="i18n.setLang('pt')">PT</button>
    <button (click)="i18n.toggleLang('pt', 'en')">PT ↔ EN</button>
    <button (click)="i18n.nextLang()">{{ i18n.lang().toUpperCase() }}</button>
  \`,
})
export class GreetingComponent {
  protected readonly i18n = inject(RssI18nTranslateService);
  protected readonly score = signal(1250);
  protected readonly unreadCount = signal(3);

  // Reactive Signal<string> bound to a key (updates automatically on language switch!)
  protected readonly pageTitle = this.i18n.select('home.title');

  // Use t() / hasKey() inside computed() or TypeScript services
  protected readonly scoreLabel = computed(() =>
    this.i18n.hasKey('hud.score') ? this.i18n.t('hud.score', { value: this.score() }) : '',
  );

  // Preload a lazy language ahead of time if needed
  protected async preloadSpanish(): Promise<void> {
    await this.i18n.ensureLoaded('es');
  }
}`;

  protected readonly pluralSnippet = `// 4. Zero-Dependency Pluralization (Intl.PluralRules — zero / one / two / few / many / other)
// In your dictionary class (pt.i18n.ts):
notifications: {
  zero: 'Você não tem novas notificações.',
  one: 'Você tem 1 nova notificação.',
  other: 'Você tem {{count}} novas notificações.',
}

// In your HTML template (parent key 'notifications' autocompletes automatically!):
<p>{{ 'notifications' | i18nTranslate: { count: 0 } }}</p>  <!-- -> notifications.zero  -->
<p>{{ 'notifications' | i18nTranslate: { count: 1 } }}</p>  <!-- -> notifications.one   -->
<p>{{ 'notifications' | i18nTranslate: { count: 5 } }}</p>  <!-- -> notifications.other -->`;

  protected readonly integritySnippet = `// 5. Dictionary Integrity Check (runtime in dev + validateIntegrity() + 1-line CI unit test!)
import { isDevMode } from '@angular/core';
import { provideRssI18nTranslate, RssI18nTranslateUtils } from '@rssbr/i18n-translate';

// Runtime: throws RssI18nIntegrityError in dev, logs console.warn in prod
provideRssI18nTranslate({
  defaultLang: 'pt',
  integrityCheck: isDevMode() ? 'error' : 'warn',
  dictionaries: { pt: PtDictionary, en: EnDictionary },
});

// On-demand check (loads all lazy languages and returns a structured RssI18nIntegrityReport):
// const report = await i18n.validateIntegrity('warn');

// Unit test / CI: fails build if any key or {{param}} placeholder is missing!
it('all dictionaries must stay in sync', () => {
  RssI18nTranslateUtils.assertIntegrity({
    pt: PtDictionary,
    en: EnDictionary,
    es: EsDictionary,
  });
});`;

  protected readonly advancedLoadersSnippet = `// 6. Runtime Registration (lazy features / plugins) & Remote Loaders (HTTP JSON / REST API)
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';

// A) Merge feature-module dictionaries dynamically at runtime:
i18n.registerDictionary('pt', CheckoutPtDictionary);
i18n.registerDictionary('en', CheckoutEnDictionary);

// B) Fetch static JSON files over HTTP (e.g. public/i18n/pt.json, public/i18n/en.json):
provideRssI18nTranslate({
  defaultLang: 'pt',
  supportedLangs: ['pt', 'en'],
  basePath: 'i18n',
});

// C) Custom async loader (REST API, GraphQL, or Headless CMS):
provideRssI18nTranslate({
  defaultLang: 'pt',
  supportedLangs: ['pt', 'en', 'es'],
  loader: async (lang) => {
    const res = await fetch(\`/api/translations/\${lang}\`);
    return res.json();
  },
});`;

  protected switchDemoLang(lang: string): void {
    void this.demoI18n.setLang(lang);
  }

  protected togglePtEn(): void {
    void this.demoI18n.toggleLang('pt', 'en');
  }

  protected cycleDemoLang(): void {
    void this.demoI18n.nextLang();
  }

  protected registerDynamicKeys(): void {
    this.demoI18n.registerDictionary('pt', RuntimePtDictionary);
    this.demoI18n.registerDictionary('en', RuntimeEnDictionary);
    this.demoI18n.registerDictionary('es', RuntimeEsDictionary);
    this.customKeyRegistered.set(true);
  }

  protected setNotificationCount(value: number): void {
    const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    this.notificationCount.set(safe);
  }

  protected adjustNotificationCount(delta: number): void {
    this.setNotificationCount(this.notificationCount() + delta);
  }

  protected async runIntegrityCheck(): Promise<void> {
    const report = await this.demoI18n.validateIntegrity('warn');
    this.integrityReport.set(report);
  }
}
