<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-i18n-translate/logo.png" alt="@rssbr/i18n-translate Logo" width="200" />
  <h1>@rssbr/i18n-translate</h1>
  <p><strong>Internacionalização (i18n) zero-dependency e SSR-safe para Angular com Signals, classes de dicionário TypeScript por idioma (<code>RssI18nDictionary</code>), lazy code-splitting, interpolação, fallback e pipe <code>| i18nTranslate</code></strong></p>

  <p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-i18n-translate/README.md">Read in English</a></p>

  [![npm version](https://img.shields.io/badge/version-1.0.1-blue?style=flat-square)](https://www.npmjs.com/package/@rssbr/i18n-translate)
  [![npm](https://img.shields.io/badge/npm-@rssbr/i18n--translate-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/i18n-translate)
  [![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/i18n-translate?lang=pt)
  [![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-i18n-translate/LICENSE)
</div>

---

## ✨ Por que usar `@rssbr/i18n-translate`?

- **1 classe TypeScript `.ts` por idioma (`implements RssI18nDictionary`)**: arquitetura 100% OOP com tipagem real, sem precisar de `resolveJsonModule` e sem risco de caminhos quebrados de assets em sub-rotas.
- **Síncrono ou Lazy Code-Splitting**: registre a classe diretamente (`pt: PtDictionary`) para carregamento imediato sem flicker, ou sob demanda via import dinâmico (`en: () => import('./i18n/en.i18n')`) gerando um chunk separado por idioma.
- **Dicionários Flat ou Aninhados**: aceite `'hud.score': 'Pontos: {{value}}'` ou `{ hud: { score: 'Pontos: {{value}}' } }` — ambos acessados por chave com ponto.
- **Signals & Zoneless First**: `lang()`, `ready()`, `loading()`, `loadedLangs()`, `supportedLangs()`, `t(key, params?)`, `select(key, params?)` e pipe standalone `| i18nTranslate`.
- **Detecção Inteligente**: query param `?lang=` → `localStorage`/`sessionStorage` → `navigator.languages` → `defaultLang`, com atualização automática de `<html lang>` e sincronização entre abas.
- **Zero Dependências & SSR-Safe**: compatível com Angular 17+ (`>=17.0.0 <23.0.0`), `sideEffects: false` e suporte opcional a `basePath` / `loader` customizado para backends REST.

---

## 📦 Instalação

```bash
npm install @rssbr/i18n-translate
```

---

## 🚀 Início Rápido

### 1. Crie uma classe `.ts` de dicionário por idioma

```ts
// src/app/i18n/pt.i18n.ts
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

### 2. Configure no `app.config.ts`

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
        pt: PtDictionary,                   // Classe síncrona instantânea
        en: () => import('./i18n/en.i18n'), // Chunk lazy separado!
      },
    }),
  ],
};
```

### 3. Use nos Componentes e Templates

```ts
import { Component, inject, signal } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-hud',
  imports: [RssI18nTranslatePipe],
  template: `
    <h1>{{ 'home.title' | i18nTranslate }}</h1>
    <p>{{ 'hud.score' | i18nTranslate: { value: score() } }}</p>
    <button (click)="i18n.nextLang()">{{ i18n.lang().toUpperCase() }}</button>
  `,
})
export class HudComponent {
  protected readonly i18n = inject(RssI18nTranslateService);
  protected readonly score = signal(1250);
}
```

---

## 🎯 Autocompletar na IDE & Chaves Tipadas (Opcional)

Faça o *module augmentation* de `RssI18nSchema` uma única vez no seu idioma principal para ter **autocompletar automático e validação de erros de digitação em tempo de compilação** no pipe `'...' | i18nTranslate`, em `i18n.t('...')`, `i18n.select('...')` e `i18n.hasKey('...')`:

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

#### Autocompletar direto nos templates HTML (`| i18nTranslate`)

Com `strictTemplates: true` habilitado no `tsconfig.json` (padrão do Angular), o Angular Language Service (WebStorm / VS Code) lê o tipo do 1º parâmetro de `RssI18nTranslatePipe.transform(key: RssI18nKey)` e sugere todas as chaves automaticamente no **lado esquerdo** do pipe:

```html
<!-- Pressione Ctrl+Space dentro das aspas para autocompletar 'home.title' | 'hud.score' -->
<h1>{{ 'home.title' | i18nTranslate }}</h1>
<p>{{ 'hud.score' | i18nTranslate: { value: score() } }}</p>

<!-- ❌ Erro em tempo de compilação (TS2345): '"hud.scor"' não faz parte de '"home.title" | "hud.score"' -->
<!-- <p>{{ 'hud.scor' | i18nTranslate }}</p> -->
```

> **Dica:** Garanta que o arquivo com o `declare module '@rssbr/i18n-translate'` (o seu `pt.i18n.ts` ou um `i18n.schema.ts` dedicado) esteja no escopo de compilação do `tsconfig.app.json` para a IDE e o `ng build` reconhecerem o autocompletar em todos os templates.

Nos idiomas secundários (`en.i18n.ts`, `es.i18n.ts`), use `RssI18nShape<AppI18nValues>` como tipo de retorno para o TypeScript avisar automaticamente caso alguma chave fique sem tradução.

---

## 🛡️ Validação de Integridade dos Dicionários (Runtime + CI)

Detecte automaticamente **chaves faltantes**, **chaves extras/órfãs** e **placeholders `{{param}}` divergentes** entre todas as classes de idioma:

```ts
import { isDevMode } from '@angular/core';
import { provideRssI18nTranslate, RssI18nTranslateUtils } from '@rssbr/i18n-translate';

// 1. Em runtime: lança RssI18nIntegrityError + console.error em dev e console.warn em prod
provideRssI18nTranslate({
  defaultLang: 'pt',
  integrityCheck: isDevMode() ? 'error' : 'warn',
  dictionaries: { pt: PtDictionary, en: EnDictionary },
});

// 2. Em teste unitário / CI (3 linhas para garantir 100% de paridade antes do deploy!)
it('todos os dicionários devem estar íntegros', () => {
  RssI18nTranslateUtils.assertIntegrity({
    pt: PtDictionary,
    en: EnDictionary,
    es: EsDictionary,
  });
});
```

Você também pode chamar `await i18n.validateIntegrity()` no `RssI18nTranslateService` para carregar e comparar todos os idiomas configurados (incluindo os lazy) de uma só vez.

---

## ⚙️ Referência de Configuração (`provideRssI18nTranslate`)

| Opção | Tipo | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `defaultLang` | `string` | `'en'` | Idioma padrão quando URL, storage e navegador não encontram correspondência. |
| `fallbackLang` | `string \| null` | `'en'` | Idioma secundário consultado quando uma chave não existe no idioma ativo. |
| `supportedLangs` | `readonly string[]` | auto | Lista explícita de códigos suportados (ex.: `['pt', 'en', 'es']`). |
| `dictionaries` | `Record<string, RssI18nDictionaryEntry>` | `undefined` | Mapa de idioma → classe `RssI18nDictionary` (síncrono) ou `() => import(...)` (chunk lazy). |
| `loader` | `(lang: string) => Promise<...>` | `undefined` | Carregador customizado (ex.: API REST ou CMS). |
| `basePath` | `string \| null` | `null` | Pasta HTTP opcional para JSON (`'i18n'` → `fetch('i18n/{lang}.json')`). |
| `storage` | `'local' \| 'session' \| 'memory'` | `'local'` | Backend de persistência da preferência do usuário. |
| `storageKey` | `string` | `'rss-i18n-translate:lang'` | Chave usada no Web Storage. |
| `syncTabs` | `boolean` | `true` | Sincroniza trocas de idioma entre abas abertas do navegador. |
| `urlParam` | `string \| null` | `'lang'` | Query param lido na inicialização (`?lang=en`) e mantido sincronizado quando presente. |
| `detectBrowserLang` | `boolean` | `true` | Detecta o idioma preferido via `navigator.languages`. |
| `updateDocumentLang` | `boolean` | `true` | Atualiza `<html lang="...">` automaticamente. |
| `htmlLangMap` | `Record<string, string>` | `undefined` | Mapeia códigos curtos para tags BCP 47 no `<html lang>` (ex.: `{ pt: 'pt-BR' }`). |
| `integrityCheck` | `'off' \| 'warn' \| 'error'` | `'off'` | Valida dicionários carregados contra `defaultLang` (chaves faltantes, extras e `{{param}}` divergentes). |

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-i18n-translate/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
