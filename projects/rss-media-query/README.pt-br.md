<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-media-query/logo.png" alt="@rssbr/media-query Logo" width="200" />
  <h1>@rssbr/media-query</h1>
  <p><strong>Detecção responsiva de media queries e breakpoints zero-dependency e SSR-safe para Angular usando <code>window.matchMedia()</code> nativo, Signals, RxJS, presets (Material, Tailwind, Bootstrap), detecção de touch/orientação e diretivas <code>[rssMediaQuery]</code> e <code>*rssMediaIf</code></strong></p>

  <p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-media-query/README.md">Read in English</a></p>

  [![npm version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](https://www.npmjs.com/package/@rssbr/media-query)
  [![npm](https://img.shields.io/badge/npm-@rssbr/media--query-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/media-query)
  [![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/media-query?lang=pt)
  [![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-media-query/LICENSE)
</div>

---

## ✨ Por que usar `@rssbr/media-query`?

- **Zero Dependência de Angular Material / CDK**: usa diretamente `window.matchMedia()` nativo do navegador — leve, tree-shakeable (`sideEffects: false`) e 100% SSR-safe.
- **Signals & Zoneless First + Compatível com RxJS**: expõe `Signal`s reativos (`current()`, `isMobile()`, `isTouch()`, `orientation()`, `prefersDark()`, `snapshot()`) e observables RxJS (`observe()`, `getMediaQuery()`, `isOnMediaQuery()`).
- **Presets & Features Prontas**: escalas `material` (padrão), `tailwind` e `bootstrap`, grupos de dispositivo, atalhos de faixa (`sm-up`..`lg-down`), `touch` / `coarse-pointer` / `fine-pointer` / `can-hover`, `retina`, `portrait` / `landscape`, `prefers-dark`, `reduced-motion`, `high-contrast` e `print`.
- **Duas Diretivas Standalone**: diretiva de atributo `[rssMediaQuery]` (sincroniza classes CSS e emite eventos de mudança) e diretiva estrutural `*rssMediaIf` (renderização condicional declarativa com template `else`).
- **Monitoramento Opcional no `<body>`**: aplica e remove automaticamente `rss-mq-xs`..`rss-mq-xl`, `rss-mq-mobile`, `rss-mq-tablet`, `rss-mq-desktop`, `rss-mq-touch`, `rss-mq-portrait` e `rss-mq-landscape`.

---

## 📦 Instalação

```bash
npm install @rssbr/media-query
```

---

## 🚀 Início Rápido

### 1. Configuração global opcional no `app.config.ts`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRssMediaQuery, RssMediaQuery } from '@rssbr/media-query';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssMediaQuery({
      preset: 'material',            // 'material' | 'tailwind' | 'bootstrap'
      autoStartBodyMonitoring: true, // Sincroniza classes rss-mq-* no <body>
      applyStateClasses: true,
      ssrFallbackBreakpoint: RssMediaQuery.Large,
      mobileBreakpoints: [RssMediaQuery.XSmall, RssMediaQuery.Small],
      tabletBreakpoints: [RssMediaQuery.Medium],
      desktopBreakpoints: [RssMediaQuery.Large, RssMediaQuery.XLarge],
      // classMap opcional (ex.: manter classes legadas do Angular Material):
      classMap: {
        [RssMediaQuery.XSmall]: 'XSmall',
        [RssMediaQuery.Small]: 'Small',
        [RssMediaQuery.Medium]: 'Medium',
        [RssMediaQuery.Large]: 'Large',
        [RssMediaQuery.XLarge]: 'XLarge',
      },
    }),
  ],
};
```

### 2. Use o `RssMediaQueryService` (Signals + RxJS)

```ts
import { Component, inject } from '@angular/core';
import { RssMediaFeature, RssMediaQuery, RssMediaQueryService } from '@rssbr/media-query';

@Component({
  selector: 'app-hud',
  template: `
    <p>Breakpoint: {{ mq.current() }} ({{ mq.orientation() }})</p>
    @if (mq.isTouch() || mq.isMobile()) {
      <app-touch-gamepad />
    }
  `,
})
export class HudComponent {
  protected readonly mq = inject(RssMediaQueryService);

  protected readonly isTabletUp = this.mq.isAtLeast(RssMediaQuery.Medium);
  protected readonly isMobileDown = this.mq.isAtMost(RssMediaQuery.Small);
  protected readonly prefersDark = this.mq.matches(RssMediaFeature.PrefersDark);
  protected readonly customWide = this.mq.matches('(min-width: 1440px)');

  // API RxJS
  protected readonly mq$ = this.mq.getMediaQuery();
  protected readonly isMobile$ = this.mq.isOnMediaQuery([RssMediaQuery.XSmall, RssMediaQuery.Small]);
  protected readonly isTouch$ = this.mq.observe(RssMediaFeature.Touch);

  // Monitoramento manual (padrão: document.body)
  protected enableBodyClasses(): void { this.mq.startMonitoring(); }
  protected disableBodyClasses(): void { this.mq.stopMonitoring(); }
}
```

### 3. Use as Diretivas `[rssMediaQuery]` & `*rssMediaIf`

```ts
import { Component } from '@angular/core';
import { RssMediaIfDirective, RssMediaQuery, RssMediaQueryDirective } from '@rssbr/media-query';

@Component({
  selector: 'app-shell',
  imports: [RssMediaQueryDirective, RssMediaIfDirective],
  template: `
    <main
      rssMediaQuery
      #mq="rssMediaQuery"
      [applyClasses]="true"
      [applyStateClasses]="true"
      (mediaQueryChange)="onBreakpoint($event)"
      (isMobileChange)="onMobile($event)"
      (isTouchChange)="onTouch($event)"
      (orientationChange)="onOrientation($event)"
      (snapshotChange)="onSnapshot($event)"
    >
      <app-touch-controls *rssMediaIf="'touch'" />

      <nav *rssMediaIf="[RssMediaQuery.XSmall, RssMediaQuery.Small]; else desktopNav">
        Menu Mobile
      </nav>
      <ng-template #desktopNav><nav>Menu Desktop</nav></ng-template>
    </main>
  `,
})
export class ShellComponent {
  protected readonly RssMediaQuery = RssMediaQuery;
  protected onBreakpoint(bp: RssMediaQuery): void { console.log(bp); }
  protected onMobile(isMobile: boolean): void { console.log(isMobile); }
  protected onTouch(isTouch: boolean): void { console.log(isTouch); }
  protected onOrientation(orientation: string): void { console.log(orientation); }
  protected onSnapshot(snapshot: unknown): void { console.log(snapshot); }
}
```

---

## 🎯 Todos os Presets `RssMediaFeature` Inclusos (31 Prontos para Uso)

| Categoria | Enum | Valor String | Query CSS Resolvida |
| :--- | :--- | :--- | :--- |
| **Grupos de Dispositivo** | `Mobile` | `'mobile'` | Queries combinadas de `mobileBreakpoints` (padrão: `XSmall`, `Small`) |
| | `Tablet` | `'tablet'` | Queries combinadas de `tabletBreakpoints` (padrão: `Medium`) |
| | `Desktop` | `'desktop'` | Queries combinadas de `desktopBreakpoints` (padrão: `Large`, `XLarge`) |
| **Combos Material** | `Handset` | `'handset'` | `(max-width: 599.98px) and (orientation: portrait), (max-width: 959.98px) and (orientation: landscape)` |
| | `HandsetPortrait` | `'handset-portrait'` | `(max-width: 599.98px) and (orientation: portrait)` |
| | `HandsetLandscape` | `'handset-landscape'` | `(max-width: 959.98px) and (orientation: landscape)` |
| | `TabletPortrait` | `'tablet-portrait'` | `(min-width: 600px) and (max-width: 839.98px) and (orientation: portrait)` |
| | `TabletLandscape` | `'tablet-landscape'` | `(min-width: 960px) and (max-width: 1279.98px) and (orientation: landscape)` |
| | `Web` | `'web'` | `(min-width: 840px) and (orientation: portrait), (min-width: 1280px) and (orientation: landscape)` |
| | `WebPortrait` | `'web-portrait'` | `(min-width: 840px) and (orientation: portrait)` |
| | `WebLandscape` | `'web-landscape'` | `(min-width: 1280px) and (orientation: landscape)` |
| **Atalhos de Faixa** | `SmUp` | `'sm-up'` | Preset ativo: `Small` + `Medium` + `Large` + `XLarge` |
| | `MdUp` | `'md-up'` | Preset ativo: `Medium` + `Large` + `XLarge` |
| | `LgUp` | `'lg-up'` | Preset ativo: `Large` + `XLarge` |
| | `XlUp` | `'xl-up'` | Preset ativo: `XLarge` |
| | `SmDown` | `'sm-down'` | Preset ativo: `XSmall` + `Small` |
| | `MdDown` | `'md-down'` | Preset ativo: `XSmall` + `Small` + `Medium` |
| | `LgDown` | `'lg-down'` | Preset ativo: `XSmall` + `Small` + `Medium` + `Large` |
| **Orientação** | `Portrait` | `'portrait'` | `(orientation: portrait)` |
| | `Landscape` | `'landscape'` | `(orientation: landscape)` |
| **Entrada & Tela** | `Touch` | `'touch'` | `(pointer: coarse), (any-pointer: coarse)` |
| | `CoarsePointer` | `'coarse-pointer'` | `(pointer: coarse)` |
| | `FinePointer` | `'fine-pointer'` | `(pointer: fine)` |
| | `CanHover` | `'can-hover'` | `(hover: hover)` |
| | `NoHover` | `'no-hover'` | `(hover: none)` |
| | `Retina` | `'retina'` | `(min-resolution: 2dppx)` |
| **Preferências & Mídia** | `PrefersDark` | `'prefers-dark'` | `(prefers-color-scheme: dark)` |
| | `PrefersLight` | `'prefers-light'` | `(prefers-color-scheme: light)` |
| | `ReducedMotion` | `'reduced-motion'` | `(prefers-reduced-motion: reduce)` |
| | `HighContrast` | `'high-contrast'` | `(prefers-contrast: more)` |
| | `Print` | `'print'` | `print` |

---

## 📐 Presets de Breakpoints Inclusos

| Breakpoint | `material` (padrão) | `tailwind` | `bootstrap` | Classe Padrão |
| :--- | :--- | :--- | :--- | :--- |
| `XSmall` | `< 600px` | `< 640px` | `< 576px` | `rss-mq-xs` |
| `Small` | `600px – 959.98px` | `640px – 767.98px` | `576px – 767.98px` | `rss-mq-sm` |
| `Medium` | `960px – 1279.98px` | `768px – 1023.98px` | `768px – 991.98px` | `rss-mq-md` |
| `Large` | `1280px – 1919.98px` | `1024px – 1279.98px` | `992px – 1199.98px` | `rss-mq-lg` |
| `XLarge` | `>= 1920px` | `>= 1280px` | `>= 1200px` | `rss-mq-xl` |

---

## 📡 API do Serviço (`RssMediaQueryService`)

| Membro | Tipo | Descrição |
| :--- | :---: | :--- |
| `current` | `Signal<RssMediaQuery>` | Breakpoint ativo (`XSmall`..`XLarge`). |
| `isXSmall` .. `isXLarge` | `Signal<boolean>` | Signals individuais por breakpoint. |
| `isMobile`, `isTablet`, `isDesktop` | `Signal<boolean>` | Signals de categoria de dispositivo (configuráveis). |
| `isTouch`, `isFinePointer`, `canHover`, `isRetina` | `Signal<boolean>` | Signals de entrada e tela. |
| `orientation`, `isPortrait`, `isLandscape` | `Signal` | Signals de orientação em tempo real. |
| `prefersDark`, `prefersLight`, `prefersReducedMotion`, `prefersHighContrast`, `isPrint` | `Signal<boolean>` | Signals de preferência do sistema e impressão. |
| `snapshot` | `Signal<RssMediaQuerySnapshot>` | Snapshot imutável de todos os signals acima. |
| `matches(query)` | Método | Retorna `Signal<boolean>` para breakpoint, `RssMediaFeature`, array (OR) ou query CSS livre. |
| `isAtLeast(bp)` / `isAtMost(bp)` | Método | Retorna `Signal<boolean>` comparando com `bp`. |
| `observe(query)` | Método | Retorna `Observable<boolean>` com `distinctUntilChanged()`. |
| `getMediaQuery()` | Método | Retorna `Observable<RssMediaQuery>`. |
| `isOnMediaQuery(types)` | Método | Retorna `Observable<boolean>` para um ou mais breakpoints. |
| `startMonitoring(target?)` / `stopMonitoring()` | Método | Aplica/remove classes responsivas no `document.body` (ou elemento alvo). |
| `getClassName(bp?)` | Método | Retorna a classe CSS mapeada para `bp` (ou o breakpoint ativo). |

---

## ⚙️ Referência de Configuração (`provideRssMediaQuery`)

| Opção | Tipo | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `preset` | `'material' \| 'tailwind' \| 'bootstrap'` | `'material'` | Preset de escala de breakpoints. |
| `breakpoints` | `Partial<RssMediaBreakpointsMap>` | `undefined` | Overrides de queries CSS mesclados sobre o preset. |
| `mobileBreakpoints` | `readonly RssMediaQuery[]` | `[XSmall, Small]` | Breakpoints classificados como mobile. |
| `tabletBreakpoints` | `readonly RssMediaQuery[]` | `[Medium]` | Breakpoints classificados como tablet. |
| `desktopBreakpoints` | `readonly RssMediaQuery[]` | `[Large, XLarge]` | Breakpoints classificados como desktop. |
| `classMap` | `RssMediaClassMap` | `rss-mq-xs`..`rss-mq-xl` | Classe CSS aplicada para cada breakpoint. |
| `applyStateClasses` | `boolean` | `true` | Adiciona `rss-mq-mobile`, `rss-mq-tablet`, `rss-mq-desktop`, `rss-mq-touch`, `rss-mq-portrait`, `rss-mq-landscape`. |
| `autoStartBodyMonitoring` | `boolean` | `false` | Inicia o monitoramento no `document.body` no bootstrap. |
| `ssrFallbackBreakpoint` | `RssMediaQuery` | `RssMediaQuery.Large` | Breakpoint usado no SSR / ambientes sem `matchMedia`. |

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-media-query/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
