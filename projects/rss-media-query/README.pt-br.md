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
- **Signals & Zoneless First + Compatível com RxJS**: Signals centrais enxutos (`current()`, `monitoring()`, `snapshot()`) e uma API unificada lazy `matches()` / `observe()` para qualquer breakpoint, `RssMediaFeature` ou query CSS — criando listeners `matchMedia` apenas para o que você realmente usar.
- **Presets & Features Prontas**: escalas `material` (padrão), `tailwind` e `bootstrap`, grupos de dispositivo, atalhos de faixa (`sm-up`..`lg-down`), `touch` / `coarse-pointer` / `fine-pointer` / `can-hover`, `retina`, `portrait` / `landscape`, `prefers-dark`, `reduced-motion`, `high-contrast` e `print`.
- **Duas Diretivas Standalone**: diretiva de atributo `[rssMediaQuery]` (sincroniza classes CSS e emite eventos de mudança) e diretiva estrutural `*rssMediaIf` (renderização condicional declarativa com template `else`).
- **Monitoramento Opcional no `<body>`**: aplica e remove automaticamente `xsmall`..`xlarge`, `mobile`, `tablet`, `desktop`, `touch`, `portrait` e `landscape` (com `classPrefix` opcional, ex.: `'mq-'` para evitar colisão com `.small` do Bootstrap).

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
      autoStartBodyMonitoring: true, // Sincroniza classes xsmall..xlarge no <body>
      applyStateClasses: true,       // Adiciona mobile / tablet / desktop / touch / portrait / landscape
      classPrefix: '',               // Prefixo opcional (ex.: 'mq-' para Bootstrap)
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
    <p>Breakpoint: {{ mq.current() }} ({{ mq.snapshot().orientation }})</p>
    @if (isTouch() || isMobile()) {
      <app-touch-gamepad />
    }
  `,
})
export class HudComponent {
  protected readonly mq = inject(RssMediaQueryService);

  protected readonly isTouch = this.mq.matches(RssMediaFeature.Touch);
  protected readonly isMobile = this.mq.matches(RssMediaFeature.Mobile);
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
import {
  RssMediaIfDirective,
  RssMediaOrientation,
  RssMediaQuery,
  RssMediaQueryDirective,
  RssMediaQuerySnapshot,
} from '@rssbr/media-query';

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

      <aside *rssMediaIf="'(min-width: 1400px)'">Painel Ultra-wide</aside>
    </main>
  `,
})
export class ShellComponent {
  protected readonly RssMediaQuery = RssMediaQuery;
  protected onBreakpoint(bp: RssMediaQuery): void { console.log(bp); }
  protected onMobile(isMobile: boolean): void { console.log(isMobile); }
  protected onTouch(isTouch: boolean): void { console.log(isTouch); }
  protected onOrientation(orientation: RssMediaOrientation): void { console.log(orientation); }
  protected onSnapshot(snapshot: RssMediaQuerySnapshot): void { console.log(snapshot); }
}
```

> **Dica (Inspeção do Navegador / DevTools):** Você também pode acompanhar tudo em tempo real pela ferramenta de inspeção do navegador (`F12` → **Elementos** para ver as classes `xsmall`..`xlarge`, `mobile`, `tablet`, `desktop`, `touch`, `portrait` e `landscape` mudando no `<body>` ou no host `[rssMediaQuery]`, além de **Device Toolbar** e **Renderização** para simular smartphones, touch, orientação, `prefers-color-scheme` e `prefers-reduced-motion`).

---

## 🎯 Todos os Presets `RssMediaFeature` Inclusos (31 Prontos para Uso)

| Categoria | Enum | Valor String | O que detecta | Query CSS Resolvida |
| :--- | :--- | :--- | :--- | :--- |
| **Grupos de Dispositivo** | `Mobile` | `'mobile'` | Larguras mobile (configurável) | Queries combinadas de `mobileBreakpoints` (padrão: `XSmall`, `Small`) |
| | `Tablet` | `'tablet'` | Larguras tablet (configurável) | Queries combinadas de `tabletBreakpoints` (padrão: `Medium`) |
| | `Desktop` | `'desktop'` | Larguras desktop (configurável) | Queries combinadas de `desktopBreakpoints` (padrão: `Large`, `XLarge`) |
| **Combos Material** | `Handset` | `'handset'` | Celular em retrato ou paisagem | `(max-width: 599.98px) and (orientation: portrait), (max-width: 959.98px) and (orientation: landscape)` |
| | `HandsetPortrait` | `'handset-portrait'` | Celular na vertical | `(max-width: 599.98px) and (orientation: portrait)` |
| | `HandsetLandscape` | `'handset-landscape'` | Celular na horizontal | `(max-width: 959.98px) and (orientation: landscape)` |
| | `TabletPortrait` | `'tablet-portrait'` | Tablet na vertical | `(min-width: 600px) and (max-width: 839.98px) and (orientation: portrait)` |
| | `TabletLandscape` | `'tablet-landscape'` | Tablet na horizontal | `(min-width: 960px) and (max-width: 1279.98px) and (orientation: landscape)` |
| | `Web` | `'web'` | Tela desktop em retrato ou paisagem | `(min-width: 840px) and (orientation: portrait), (min-width: 1280px) and (orientation: landscape)` |
| | `WebPortrait` | `'web-portrait'` | Monitor grande na vertical | `(min-width: 840px) and (orientation: portrait)` |
| | `WebLandscape` | `'web-landscape'` | Desktop widescreen padrão | `(min-width: 1280px) and (orientation: landscape)` |
| **Atalhos de Faixa** | `SmUp` | `'sm-up'` | `Small` ou maior | Preset ativo: `Small` + `Medium` + `Large` + `XLarge` |
| | `MdUp` | `'md-up'` | `Medium` ou maior | Preset ativo: `Medium` + `Large` + `XLarge` |
| | `LgUp` | `'lg-up'` | `Large` ou maior | Preset ativo: `Large` + `XLarge` |
| | `XlUp` | `'xl-up'` | Somente `XLarge` | Preset ativo: `XLarge` |
| | `SmDown` | `'sm-down'` | `Small` ou menor | Preset ativo: `XSmall` + `Small` |
| | `MdDown` | `'md-down'` | `Medium` ou menor | Preset ativo: `XSmall` + `Small` + `Medium` |
| | `LgDown` | `'lg-down'` | `Large` ou menor | Preset ativo: `XSmall` + `Small` + `Medium` + `Large` |
| **Orientação** | `Portrait` | `'portrait'` | Altura maior ou igual à largura | `(orientation: portrait)` |
| | `Landscape` | `'landscape'` | Largura maior que a altura | `(orientation: landscape)` |
| **Entrada & Tela** | `Touch` | `'touch'` | Telas touch (celulares/tablets, mesmo deitado) | `(pointer: coarse), (any-pointer: coarse)` |
| | `CoarsePointer` | `'coarse-pointer'` | Entrada principal por toque/dedo | `(pointer: coarse)` |
| | `FinePointer` | `'fine-pointer'` | Entrada principal por mouse/trackpad | `(pointer: fine)` |
| | `CanHover` | `'can-hover'` | Dispositivo suporta hover real | `(hover: hover)` |
| | `NoHover` | `'no-hover'` | Dispositivo sem suporte a hover (somente toque) | `(hover: none)` |
| | `Retina` | `'retina'` | Telas de alta densidade (HiDPI / 2x) | `(min-resolution: 2dppx)` |
| **Preferências & Mídia** | `PrefersDark` | `'prefers-dark'` | Preferência de modo escuro do SO/navegador | `(prefers-color-scheme: dark)` |
| | `PrefersLight` | `'prefers-light'` | Preferência de modo claro do SO/navegador | `(prefers-color-scheme: light)` |
| | `ReducedMotion` | `'reduced-motion'` | Acessibilidade: reduzir animações | `(prefers-reduced-motion: reduce)` |
| | `HighContrast` | `'high-contrast'` | Acessibilidade: maior contraste | `(prefers-contrast: more)` |
| | `Print` | `'print'` | Pré-visualização ou impressão da página | `print` |

---

## 📐 Presets de Breakpoints Inclusos

| Breakpoint | `material` (padrão) | `tailwind` | `bootstrap` | Classe Padrão |
| :--- | :--- | :--- | :--- | :--- |
| `XSmall` | `< 600px` | `< 640px` | `< 576px` | `xsmall` |
| `Small` | `600px – 959.98px` | `640px – 767.98px` | `576px – 767.98px` | `small` |
| `Medium` | `960px – 1279.98px` | `768px – 1023.98px` | `768px – 991.98px` | `medium` |
| `Large` | `1280px – 1919.98px` | `1024px – 1279.98px` | `992px – 1199.98px` | `large` |
| `XLarge` | `>= 1920px` | `>= 1280px` | `>= 1200px` | `xlarge` |

---

## 📡 API do Serviço (`RssMediaQueryService`)

| Membro | Tipo | Descrição |
| :--- | :---: | :--- |
| `current` | `Signal<RssMediaQuery>` | Breakpoint ativo (`XSmall`..`XLarge`). |
| `monitoring` | `Signal<boolean>` | `true` enquanto `startMonitoring()` estiver ativo no `document.body` (ou elemento alvo). |
| `snapshot` | `Signal<RssMediaQuerySnapshot>` | Snapshot imutável enxuto (`breakpoint`, `isMobile`, `isTablet`, `isDesktop`, `isTouch`, `orientation`). |
| `matches(query)` | Método | `Signal<boolean>` lazy para breakpoint, `RssMediaFeature`, array (OR) ou query CSS livre. |
| `isAtLeast(bp)` / `isAtMost(bp)` | Método | Retorna `Signal<boolean>` comparando com `bp`. |
| `observe(query)` | Método | Retorna `Observable<boolean>` com `distinctUntilChanged()`. |
| `getMediaQuery()` | Método | Retorna `Observable<RssMediaQuery>`. |
| `isOnMediaQuery(types)` | Método | Retorna `Observable<boolean>` para um ou mais breakpoints. |
| `startMonitoring(target?)` / `stopMonitoring()` | Método | Aplica/remove classes responsivas no `document.body` (ou elemento alvo). |
| `getClassName(bp?)` | Método | Retorna a classe CSS mapeada para `bp` (ou o breakpoint ativo), incluindo `classPrefix`. |
| `getConfig()` | Método | Retorna a configuração imutável `RssMediaQueryConfig` resolvida. |

---

## 🧩 API das Diretivas (`[rssMediaQuery]` & `*rssMediaIf`)

| Diretiva | Membro | Tipo | Tipo / Padrão | Descrição |
| :--- | :--- | :---: | :--- | :--- |
| `[rssMediaQuery]` | `exportAs` | Ref. de template | `'rssMediaQuery'` | Expõe `current()`, `snapshot()` e `mediaQuery` no template. |
| | `applyClasses` | Input | `boolean` (`true`) | Sincroniza a classe CSS do breakpoint ativo (`xsmall`..`xlarge`) no host. |
| | `applyStateClasses` | Input | `boolean \| undefined` | Sobrescreve `applyStateClasses` global (`mobile`, `tablet`, `desktop`, `touch`, `portrait`, `landscape`). |
| | `mediaQueryChange` | Output | `RssMediaQuery` | Emite quando o breakpoint ativo muda. |
| | `isMobileChange` | Output | `boolean` | Emite ao entrar/sair da faixa mobile. |
| | `isTouchChange` | Output | `boolean` | Emite quando a capacidade touch muda. |
| | `orientationChange` | Output | `RssMediaOrientation` | Emite ao alternar entre `'portrait'` e `'landscape'`. |
| | `snapshotChange` | Output | `RssMediaQuerySnapshot` | Emite o snapshot central em qualquer mudança de layout. |
| `*rssMediaIf` | `rssMediaIf` | Input (obrig.) | `RssMediaQueryInput` | Breakpoint, `RssMediaFeature`, array (OR) ou media query CSS livre. |
| | `rssMediaIfElse` | Input | `TemplateRef \| null` | Template alternativo renderizado quando a query não corresponde. |

---

## ⚙️ Referência de Configuração (`provideRssMediaQuery`)

| Opção | Tipo | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `preset` | `'material' \| 'tailwind' \| 'bootstrap'` | `'material'` | Preset de escala de breakpoints. |
| `breakpoints` | `Partial<RssMediaBreakpointsMap>` | `undefined` | Overrides de queries CSS mesclados sobre o preset. |
| `mobileBreakpoints` | `readonly RssMediaQuery[]` | `[XSmall, Small]` | Breakpoints classificados como mobile. |
| `tabletBreakpoints` | `readonly RssMediaQuery[]` | `[Medium]` | Breakpoints classificados como tablet. |
| `desktopBreakpoints` | `readonly RssMediaQuery[]` | `[Large, XLarge]` | Breakpoints classificados como desktop. |
| `classPrefix` | `string` | `''` | Prefixo opcional adicionado às classes de breakpoint e estado (ex.: `'mq-'` → `mq-small`, `mq-mobile`). |
| `classMap` | `RssMediaClassMap` | `xsmall`..`xlarge` | Classe CSS aplicada para cada breakpoint. |
| `applyStateClasses` | `boolean` | `true` | Adiciona `mobile`, `tablet`, `desktop`, `touch`, `portrait`, `landscape`. |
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
