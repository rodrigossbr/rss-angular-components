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
  protected readonly customKeyRegistered = signal<boolean>(false);
  protected readonly integrityReport = signal<RssI18nIntegrityReport | null>(null);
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
    loadedDictionary: this.demoI18n.getLoadedDictionary(),
    integrityReport: this.integrityReport(),
  }));

  protected readonly dictionaryClassSnippet = `// 1. Create one TypeScript class per language implementing RssI18nDictionary
// src/app/i18n/pt.i18n.ts
import { RssI18nDictionary } from '@rssbr/i18n-translate';

export default class PtDictionary implements RssI18nDictionary {
  public getValues() {
    return {
      home: { title: 'RSS Arcade' },
      hud: { score: 'Pontos: {{value}}' },
    } as const;
  }
}

// Optional: enable IDE autocomplete & compile-time key checks on | i18nTranslate and t()!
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
      hud: { score: 'Score: {{value}}' },
    };
  }
}`;

  protected readonly providerSnippet = `// 2. Register in app.config.ts (sync class or lazy code-split dynamic import)
import { ApplicationConfig } from '@angular/core';
import { provideRssI18nTranslate } from '@rssbr/i18n-translate';
import PtDictionary from './i18n/pt.i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssI18nTranslate({
      defaultLang: 'pt',
      fallbackLang: 'en',
      supportedLangs: ['pt', 'en', 'es'],
      htmlLangMap: { pt: 'pt-BR', en: 'en', es: 'es' },
      dictionaries: {
        pt: PtDictionary,                     // Instant sync class
        en: () => import('./i18n/en.i18n'),   // Lazy chunk!
        es: () => import('./i18n/es.i18n'),   // Lazy chunk!
      },
    }),
  ],
};`;

  protected readonly usageSnippet = `// 3. Use in components & HTML templates with IDE autocomplete on | i18nTranslate
import { Component, inject, signal } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-greeting',
  imports: [RssI18nTranslatePipe],
  template: \`
    <!-- Ctrl+Space inside quotes autocompletes 'home.title' | 'hud.score' -->
    <h1>{{ 'home.title' | i18nTranslate }}</h1>
    <p>{{ 'hud.score' | i18nTranslate: { value: score() } }}</p>

    <!-- ❌ Compile-time error if a key has a typo (strictTemplates: true): -->
    <!-- <p>{{ 'hud.scor' | i18nTranslate }}</p> -->

    <button (click)="i18n.nextLang()">{{ i18n.lang().toUpperCase() }}</button>
  \`,
})
export class GreetingComponent {
  protected readonly i18n = inject(RssI18nTranslateService);
  protected readonly score = signal(1250);
}`;

  protected readonly integritySnippet = `// 4. Dictionary Integrity Check (runtime in dev + 1-line CI unit test!)
import { isDevMode } from '@angular/core';
import { provideRssI18nTranslate, RssI18nTranslateUtils } from '@rssbr/i18n-translate';

// Runtime: throws RssI18nIntegrityError in dev, logs console.warn in prod
provideRssI18nTranslate({
  defaultLang: 'pt',
  integrityCheck: isDevMode() ? 'error' : 'warn',
  dictionaries: { pt: PtDictionary, en: EnDictionary },
});

// Unit test / CI: fails build if any key or {{param}} placeholder is missing!
it('all dictionaries must stay in sync', () => {
  RssI18nTranslateUtils.assertIntegrity({
    pt: PtDictionary,
    en: EnDictionary,
    es: EsDictionary,
  });
});`;

  protected switchDemoLang(lang: string): void {
    void this.demoI18n.setLang(lang);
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

  protected async runIntegrityCheck(): Promise<void> {
    const report = await this.demoI18n.validateIntegrity('warn');
    this.integrityReport.set(report);
  }
}
