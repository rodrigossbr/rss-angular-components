<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-i18n-translate/logo.png" alt="@rssbr/i18n-translate Logo" width="200" />
  <h1>@rssbr/i18n-translate</h1>
  <p><strong>Zero-dependency, SSR-safe Angular internationalization (i18n) powered by Signals, per-language TypeScript dictionary classes (<code>RssI18nDictionary</code>), lazy code-splitting, IDE autocomplete, built-in pluralization (<code>Intl.PluralRules</code>), integrity checks, and <code>| i18nTranslate</code> pipe</strong></p>

  <p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-i18n-translate/README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![npm version](https://img.shields.io/badge/version-1.1.0-blue?style=flat-square)](https://www.npmjs.com/package/@rssbr/i18n-translate)
  [![npm](https://img.shields.io/badge/npm-@rssbr/i18n--translate-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/i18n-translate)
  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/i18n-translate?lang=en)
  [![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-i18n-translate/LICENSE)
</div>

---

## ✨ Why `@rssbr/i18n-translate`?

- **1 TypeScript class file per language (`implements RssI18nDictionary` or `static getValues()`)**: clean OOP architecture with compile-time checking, no `resolveJsonModule` required, and zero broken asset paths on sub-routes.
- **Sync or Lazy Code-Splitting**: pass a dictionary class directly (`pt: PtDictionary`) for instant zero-flicker hydration, or lazy-load via dynamic import (`en: () => import('./i18n/en.i18n')`) so each language compiles into its own separate JS chunk.
- **Flat or Nested Key-Value Maps**: write `'hud.score': 'Score: {{value}}'` or `{ hud: { score: 'Score: {{value}}' } }` — both resolve with dot notation.
- **IDE Autocomplete & Integrity Verification**: optional `RssI18nSchema` module augmentation gives autocomplete on `| i18nTranslate`, `t()`, `select()`, and `hasKey()`; `RssI18nShape` and `assertIntegrity()` catch missing keys or mismatched `{{param}}` placeholders in dev & CI.
- **Built-In Pluralization (`Intl.PluralRules`)**: zero-dependency CLDR plural rules (`zero`, `one`, `two`, `few`, `many`, `other`) by passing `{ count }` — no ICU syntax needed.
- **Signals & Zoneless First**: `lang()`, `ready()`, `loading()`, `loadedLangs()`, `supportedLangs()`, `t(key, params?)`, `select(key, params?)`, `hasKey()`, `registerDictionary()`, and standalone `| i18nTranslate` pipe.
- **Smart Language Resolution**: `?lang=` query param → `localStorage`/`sessionStorage` → `navigator.languages` → `defaultLang`, plus `<html lang>` updates and cross-tab sync.
- **Zero Dependencies & SSR-Safe**: Angular 17+ (`>=17.0.0 <23.0.0`), `sideEffects: false`, and optional HTTP `basePath` / custom `loader` for remote APIs.

---

## 📦 Installation

```bash
npm install @rssbr/i18n-translate
```

---

## 🚀 Quick Start

### 1. Create one `.ts` dictionary class per language

```ts
// src/app/i18n/pt.i18n.ts (supports nested objects, flat 'hud.score' keys, or static getValues())
import { RssI18nDictionary, RssI18nValues } from '@rssbr/i18n-translate';

export default class PtDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      home: {
        title: 'RSS Arcade',
      },
      hud: {
        score: 'Pontos: {{value}}',
      },
    };
  }
}
```

> **Tip:** Prefer a static class without instantiation? `public static getValues(): RssI18nValues` is also natively supported, as well as flat dot-notation keys like `'hud.score': 'Pontos: {{value}}'`.

```ts
// src/app/i18n/en.i18n.ts
import { RssI18nDictionary, RssI18nValues } from '@rssbr/i18n-translate';

export default class EnDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      home: {
        title: 'RSS Arcade',
      },
      hud: {
        score: 'Score: {{value}}',
      },
    };
  }
}
```

### 2. Provide in `app.config.ts`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRssI18nTranslate } from '@rssbr/i18n-translate';
import PtDictionary from './i18n/pt.i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssI18nTranslate({
      defaultLang: 'pt',
      fallbackLang: 'en',
      supportedLangs: ['pt', 'en'],
      htmlLangMap: { pt: 'pt-BR', en: 'en' },
      dictionaries: {
        pt: PtDictionary,                   // Instant sync class
        en: () => import('./i18n/en.i18n'), // Lazy code-split chunk!
      },
    }),
  ],
};
```

### 3. Use in Components & Templates

```ts
import { Component, computed, inject, signal } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-hud',
  imports: [RssI18nTranslatePipe],
  template: `
    <h1>{{ title() }}</h1>
    <p>{{ 'hud.score' | i18nTranslate: { value: score() } }}</p>

    <button (click)="i18n.setLang('pt')">PT</button>
    <button (click)="i18n.toggleLang('pt', 'en')">PT ↔ EN</button>
    <button (click)="i18n.nextLang()">{{ i18n.lang().toUpperCase() }}</button>
  `,
})
export class HudComponent {
  protected readonly i18n = inject(RssI18nTranslateService);
  protected readonly score = signal(1250);

  // Reactive Signal<string> for a single key
  protected readonly title = this.i18n.select('home.title');

  // Use t() / hasKey() inside computed() or TypeScript services
  protected readonly scoreText = computed(() =>
    this.i18n.hasKey('hud.score') ? this.i18n.t('hud.score', { value: this.score() }) : '',
  );
}
```

---

## 🎯 IDE Autocomplete & Type-Safe Keys (Optional)

Augment `RssI18nSchema` once in your primary dictionary file to get **full IDE autocomplete and compile-time typo detection** on `'...' | i18nTranslate`, `i18n.t('...')`, `i18n.select('...')`, and `i18n.hasKey('...')`:

```ts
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

type AppI18nValues = ReturnType<PtDictionary['getValues']>;

declare module '@rssbr/i18n-translate' {
  interface RssI18nSchema extends AppI18nValues {}
}
```

#### Autocomplete directly inside HTML templates (`| i18nTranslate`)

With `strictTemplates: true` enabled in `tsconfig.json` (Angular's default), the Angular Language Service (WebStorm / VS Code) inspects the first argument of `RssI18nTranslatePipe.transform(key: RssI18nKey)` and automatically suggests every key on the **left-hand side** of the pipe:

```html
<!-- Press Ctrl+Space inside the quotes to autocomplete 'home.title' | 'hud.score' -->
<h1>{{ 'home.title' | i18nTranslate }}</h1>
<p>{{ 'hud.score' | i18nTranslate: { value: score() } }}</p>

<!-- ❌ Compile-time error (TS2345): Argument of type '"hud.scor"' is not assignable to parameter of type '"home.title" | "hud.score"' -->
<!-- <p>{{ 'hud.scor' | i18nTranslate }}</p> -->
```

> **Tip:** Make sure your primary dictionary file (or a dedicated `i18n.schema.ts`) is included in your `tsconfig.app.json` compilation scope so the IDE and `ng build` always pick up the `RssI18nSchema` augmentation.

Use `RssI18nShape<AppI18nValues>` in secondary languages (`en.i18n.ts`, `es.i18n.ts`) so TypeScript guarantees every key is translated across all languages.

---

## 🔢 Built-In Pluralization (`Intl.PluralRules`, Zero-Dependency)

Define a nested plural block using standard CLDR categories (`zero`, `one`, `two`, `few`, `many`, `other`) — no cryptic ICU syntax required:

```ts
// pt.i18n.ts
notifications: {
  zero: 'Nenhuma notificação',
  one: 'Você tem 1 notificação',
  other: 'Você tem {{count}} notificações',
}
```

Pass `{ count }` to the same pipe or `t()` call (parent key `'notifications'` is automatically included in `RssI18nSchema` autocomplete!):

```html
<!-- 0 -> "Nenhuma notificação" | 1 -> "Você tem 1 notificação" | 5 -> "Você tem 5 notificações" -->
<p>{{ 'notifications' | i18nTranslate: { count: total() } }}</p>
```

- Uses the browser/Node native **`Intl.PluralRules`** (cached per locale for zero overhead);
- Automatically checks `.zero` when `count === 0`, falls back to `Intl.PluralRules(locale).select(count)`, and finally `.other`;
- Fully validated by `RssI18nShape` and `assertIntegrity()`.

---

## 🛡️ Dictionary Integrity Verification (Runtime + CI)

Catch **missing keys**, **extra/orphan keys**, and **mismatched `{{param}}` placeholders** across all language classes automatically:

```ts
import { isDevMode } from '@angular/core';
import { provideRssI18nTranslate, RssI18nTranslateUtils } from '@rssbr/i18n-translate';

// 1. Runtime check: throws RssI18nIntegrityError + logs to console in dev, warns in prod
provideRssI18nTranslate({
  defaultLang: 'pt',
  integrityCheck: isDevMode() ? 'error' : 'warn',
  dictionaries: { pt: PtDictionary, en: EnDictionary },
});

// 2. Unit test / CI (3 lines to guarantee 100% parity before shipping!)
it('all dictionaries must stay in sync', () => {
  RssI18nTranslateUtils.assertIntegrity({
    pt: PtDictionary,
    en: EnDictionary,
    es: EsDictionary,
  });
});
```

You can also call `await i18n.validateIntegrity()` on `RssI18nTranslateService` to load and inspect every configured language (including lazy chunks) at once.

---

## 🌐 Runtime Registration & Remote Loaders

Merge feature-module dictionaries on the fly, load static JSON assets over HTTP, or fetch translations from any REST API / CMS:

```ts
import { provideRssI18nTranslate } from '@rssbr/i18n-translate';

// 1. Merge dictionaries dynamically in lazy routes / plugins
i18n.registerDictionary('pt', CheckoutPtDictionary);
i18n.registerDictionary('en', CheckoutEnDictionary);

// 2. Fetch static HTTP JSON files (e.g. public/i18n/pt.json, public/i18n/en.json)
provideRssI18nTranslate({
  defaultLang: 'pt',
  supportedLangs: ['pt', 'en'],
  basePath: 'i18n',
});

// 3. Custom async loader (REST API, GraphQL, or Headless CMS)
provideRssI18nTranslate({
  defaultLang: 'pt',
  supportedLangs: ['pt', 'en', 'es'],
  loader: async (lang) => {
    const res = await fetch(`/api/translations/${lang}`);
    return res.json();
  },
});
```

---

## 📡 Service API (`RssI18nTranslateService`)

| Member | Kind | Description |
| :--- | :---: | :--- |
| `lang` | `Signal<string>` | Currently active language code. |
| `ready` | `Signal<boolean>` | `true` once the active language catalog is loaded in memory. |
| `loading` | `Signal<boolean>` | `true` while any lazy/remote dictionary request is in flight. |
| `loadedLangs` | `Signal<readonly string[]>` | List of languages already loaded in memory. |
| `supportedLangs` | `Signal<readonly string[]>` | List of configured / available languages. |
| `t(key, params?)` | Method | Resolves a key (including plural groups via `{ count }`) with `{{param}}` interpolation and fallback. |
| `select(key, params?)` | Method | Returns a reactive `Signal<string>` bound to a translation key. |
| `hasKey(key, lang?)` | Method | Returns `true` if the key (or plural group via `.other`) exists in the active or target language. |
| `isLoaded(lang)` | Method | Returns `true` if the given language catalog is already in memory. |
| `setLang(lang)` | Async Method | Switches language, persists preference, updates `?lang=` if present, and loads the catalog. |
| `nextLang()` | Async Method | Cycles to the next language in `supportedLangs()`. |
| `toggleLang(langA?, langB?)` | Async Method | Toggles between two languages (defaults to the first two supported languages). |
| `ensureLoaded(lang)` | Async Method | Preloads a lazy/remote language catalog without changing the active language. |
| `registerDictionary(lang, dict)` | Method | Merges a dictionary class, static class, or plain object into `lang` at runtime. |
| `validateIntegrity(mode?)` | Async Method | Loads all supported languages and validates key & placeholder parity against `defaultLang`. |
| `getLoadedDictionary(lang?)` | Method | Returns a shallow readonly snapshot of the flattened catalog for debugging/inspection. |

---

## ⚙️ Configuration Reference (`provideRssI18nTranslate`)

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `defaultLang` | `string` | `'en'` | Default language when URL, storage, and browser detection find no match. |
| `fallbackLang` | `string \| null` | `'en'` | Secondary language consulted whenever a key is missing in the active language. |
| `supportedLangs` | `readonly string[]` | auto | Explicit list of supported language codes (e.g. `['pt', 'en', 'es']`). |
| `dictionaries` | `Record<string, RssI18nDictionaryEntry>` | `undefined` | Map of language code → `RssI18nDictionary` class (sync) or `() => import(...)` (lazy chunk). |
| `loader` | `(lang: string) => Promise<...>` | `undefined` | Custom loader (e.g. REST API, CMS, or custom bundler). |
| `basePath` | `string \| null` | `null` | Optional HTTP JSON folder (`'i18n'` → `fetch('i18n/{lang}.json')`). |
| `storage` | `'local' \| 'session' \| 'memory'` | `'local'` | Persistence backend for the user's selected language. |
| `storageKey` | `string` | `'rss-i18n-translate:lang'` | Storage key used when persisting to Web Storage. |
| `syncTabs` | `boolean` | `true` | Synchronizes language switches across open browser tabs. |
| `urlParam` | `string \| null` | `'lang'` | Query param read on startup (`?lang=en`) and kept in sync when present. |
| `detectBrowserLang` | `boolean` | `true` | Detects preferred language from `navigator.languages`. |
| `updateDocumentLang` | `boolean` | `true` | Updates `<html lang="...">` automatically. |
| `htmlLangMap` | `Record<string, string>` | `undefined` | Maps short codes to full BCP 47 `<html lang>` tags (e.g. `{ pt: 'pt-BR' }`). |
| `integrityCheck` | `'off' \| 'warn' \| 'error'` | `'off'` | Validates loaded dictionaries against `defaultLang` (missing keys, extra keys & `{{param}}` mismatches). |

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-i18n-translate/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
