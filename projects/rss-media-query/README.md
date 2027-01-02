<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-media-query/logo.png" alt="@rssbr/media-query Logo" width="200" />
  <h1>@rssbr/media-query</h1>
  <p><strong>Zero-dependency, SSR-safe Angular responsive media query &amp; breakpoint detection powered by native <code>window.matchMedia()</code>, Signals, RxJS, presets (Material, Tailwind, Bootstrap), touch/orientation detection, <code>[rssMediaQuery]</code> and <code>*rssMediaIf</code> directives</strong></p>

  <p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-media-query/README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![npm version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](https://www.npmjs.com/package/@rssbr/media-query)
  [![npm](https://img.shields.io/badge/npm-@rssbr/media--query-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/media-query)
  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/media-query?lang=en)
  [![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-media-query/LICENSE)
</div>

---

## ✨ Why `@rssbr/media-query`?

- **Zero Angular Material / CDK Dependency**: uses native browser `window.matchMedia()` directly — lightweight, tree-shakeable (`sideEffects: false`), and fully SSR-safe.
- **Signals & Zoneless First + RxJS Compatible**: lean core Signals (`current()`, `monitoring()`, `snapshot()`) plus a unified lazy `matches()` / `observe()` API for every breakpoint, `RssMediaFeature`, or custom CSS query — opening `matchMedia` listeners only for what you actually use.
- **Predefined Presets & Features**: built-in `material` (default), `tailwind`, and `bootstrap` breakpoint scales, device groups, range shortcuts (`sm-up`..`lg-down`), `touch` / `coarse-pointer` / `fine-pointer` / `can-hover`, `retina`, `portrait` / `landscape`, `prefers-dark`, `reduced-motion`, `high-contrast`, and `print`.
- **Two Standalone Directives**: `[rssMediaQuery]` attribute directive (syncs CSS classes and emits change events) and `*rssMediaIf` structural directive (declarative conditional rendering with `else` template).
- **Optional `<body>` Class Monitoring**: syncs `xsmall`..`xlarge` plus `mobile`, `tablet`, `desktop`, `touch`, `portrait`, and `landscape` onto `document.body` cleanly (with optional `classPrefix`, e.g. `'mq-'` to avoid Bootstrap's `.small` collision).

---

## 📦 Installation

```bash
npm install @rssbr/media-query
```

---

## 🚀 Quick Start

### 1. Optional global configuration in `app.config.ts`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRssMediaQuery, RssMediaQuery } from '@rssbr/media-query';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssMediaQuery({
      preset: 'material',            // 'material' | 'tailwind' | 'bootstrap'
      autoStartBodyMonitoring: true, // Syncs xsmall..xlarge classes on <body>
      applyStateClasses: true,       // Adds mobile / tablet / desktop / touch / portrait / landscape
      classPrefix: '',               // Optional prefix (e.g. 'mq-' for Bootstrap)
      ssrFallbackBreakpoint: RssMediaQuery.Large,
      mobileBreakpoints: [RssMediaQuery.XSmall, RssMediaQuery.Small],
      tabletBreakpoints: [RssMediaQuery.Medium],
      desktopBreakpoints: [RssMediaQuery.Large, RssMediaQuery.XLarge],
      // Optional custom classMap (e.g. legacy Angular Material class names):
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

### 2. Use `RssMediaQueryService` (Signals + RxJS)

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

  // RxJS API
  protected readonly mq$ = this.mq.getMediaQuery();
  protected readonly isMobile$ = this.mq.isOnMediaQuery([RssMediaQuery.XSmall, RssMediaQuery.Small]);
  protected readonly isTouch$ = this.mq.observe(RssMediaFeature.Touch);

  // Manual monitoring (defaults to document.body)
  protected enableBodyClasses(): void { this.mq.startMonitoring(); }
  protected disableBodyClasses(): void { this.mq.stopMonitoring(); }
}
```

### 3. Use `[rssMediaQuery]` & `*rssMediaIf` Directives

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
        Mobile Nav
      </nav>
      <ng-template #desktopNav><nav>Desktop Nav</nav></ng-template>

      <aside *rssMediaIf="'(min-width: 1400px)'">Ultra-wide Panel</aside>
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

> **Tip (Browser DevTools):** You can also follow every change live using your browser's inspection tools (`F12` → **Elements** to watch `xsmall`..`xlarge`, `mobile`, `tablet`, `desktop`, `touch`, `portrait`, and `landscape` classes update on `<body>` or `[rssMediaQuery]` hosts, plus **Device Toolbar** and **Rendering** to emulate smartphones, touch input, orientation, `prefers-color-scheme`, and `prefers-reduced-motion`).

---

## 🎯 Built-In `RssMediaFeature` Presets (31 Ready-to-Use)

| Category | Enum Member | String Value | What It Detects | Resolved CSS Query |
| :--- | :--- | :--- | :--- | :--- |
| **Device Groups** | `Mobile` | `'mobile'` | Mobile viewport sizes (configurable) | Combined queries from `mobileBreakpoints` (default: `XSmall`, `Small`) |
| | `Tablet` | `'tablet'` | Tablet viewport sizes (configurable) | Combined queries from `tabletBreakpoints` (default: `Medium`) |
| | `Desktop` | `'desktop'` | Desktop viewport sizes (configurable) | Combined queries from `desktopBreakpoints` (default: `Large`, `XLarge`) |
| **Material Combos** | `Handset` | `'handset'` | Phone-sized screen in portrait or landscape | `(max-width: 599.98px) and (orientation: portrait), (max-width: 959.98px) and (orientation: landscape)` |
| | `HandsetPortrait` | `'handset-portrait'` | Phone held vertically | `(max-width: 599.98px) and (orientation: portrait)` |
| | `HandsetLandscape` | `'handset-landscape'` | Phone rotated horizontally | `(max-width: 959.98px) and (orientation: landscape)` |
| | `TabletPortrait` | `'tablet-portrait'` | Tablet held vertically | `(min-width: 600px) and (max-width: 839.98px) and (orientation: portrait)` |
| | `TabletLandscape` | `'tablet-landscape'` | Tablet rotated horizontally | `(min-width: 960px) and (max-width: 1279.98px) and (orientation: landscape)` |
| | `Web` | `'web'` | Desktop-sized viewport in portrait or landscape | `(min-width: 840px) and (orientation: portrait), (min-width: 1280px) and (orientation: landscape)` |
| | `WebPortrait` | `'web-portrait'` | Large vertical screen / monitor | `(min-width: 840px) and (orientation: portrait)` |
| | `WebLandscape` | `'web-landscape'` | Standard widescreen desktop | `(min-width: 1280px) and (orientation: landscape)` |
| **Range Shortcuts** | `SmUp` | `'sm-up'` | `Small` and wider | Active preset: `Small` + `Medium` + `Large` + `XLarge` |
| | `MdUp` | `'md-up'` | `Medium` and wider | Active preset: `Medium` + `Large` + `XLarge` |
| | `LgUp` | `'lg-up'` | `Large` and wider | Active preset: `Large` + `XLarge` |
| | `XlUp` | `'xl-up'` | `XLarge` only | Active preset: `XLarge` |
| | `SmDown` | `'sm-down'` | `Small` and narrower | Active preset: `XSmall` + `Small` |
| | `MdDown` | `'md-down'` | `Medium` and narrower | Active preset: `XSmall` + `Small` + `Medium` |
| | `LgDown` | `'lg-down'` | `Large` and narrower | Active preset: `XSmall` + `Small` + `Medium` + `Large` |
| **Orientation** | `Portrait` | `'portrait'` | Height greater than or equal to width | `(orientation: portrait)` |
| | `Landscape` | `'landscape'` | Width greater than height | `(orientation: landscape)` |
| **Input & Display** | `Touch` | `'touch'` | Touchscreens (phones & tablets, even in landscape) | `(pointer: coarse), (any-pointer: coarse)` |
| | `CoarsePointer` | `'coarse-pointer'` | Primary input is touch / finger | `(pointer: coarse)` |
| | `FinePointer` | `'fine-pointer'` | Primary input is mouse / trackpad | `(pointer: fine)` |
| | `CanHover` | `'can-hover'` | Device supports true hover states | `(hover: hover)` |
| | `NoHover` | `'no-hover'` | Device has no hover capability (touch-only) | `(hover: none)` |
| | `Retina` | `'retina'` | High-DPI / 2x pixel density displays | `(min-resolution: 2dppx)` |
| **Preferences & Media** | `PrefersDark` | `'prefers-dark'` | OS or browser dark mode preference | `(prefers-color-scheme: dark)` |
| | `PrefersLight` | `'prefers-light'` | OS or browser light mode preference | `(prefers-color-scheme: light)` |
| | `ReducedMotion` | `'reduced-motion'` | Accessibility setting to minimize animations | `(prefers-reduced-motion: reduce)` |
| | `HighContrast` | `'high-contrast'` | Accessibility setting for increased contrast | `(prefers-contrast: more)` |
| | `Print` | `'print'` | Print preview or printed page | `print` |

---

## 📐 Built-In Breakpoint Presets

| Breakpoint | `material` (default) | `tailwind` | `bootstrap` | Default Class |
| :--- | :--- | :--- | :--- | :--- |
| `XSmall` | `< 600px` | `< 640px` | `< 576px` | `xsmall` |
| `Small` | `600px – 959.98px` | `640px – 767.98px` | `576px – 767.98px` | `small` |
| `Medium` | `960px – 1279.98px` | `768px – 1023.98px` | `768px – 991.98px` | `medium` |
| `Large` | `1280px – 1919.98px` | `1024px – 1279.98px` | `992px – 1199.98px` | `large` |
| `XLarge` | `>= 1920px` | `>= 1280px` | `>= 1200px` | `xlarge` |

---

## 📡 Service API (`RssMediaQueryService`)

| Member | Kind | Description |
| :--- | :---: | :--- |
| `current` | `Signal<RssMediaQuery>` | Active breakpoint (`XSmall`..`XLarge`). |
| `monitoring` | `Signal<boolean>` | `true` while `startMonitoring()` is active on `document.body` (or target element). |
| `snapshot` | `Signal<RssMediaQuerySnapshot>` | Core immutable snapshot (`breakpoint`, `isMobile`, `isTablet`, `isDesktop`, `isTouch`, `orientation`). |
| `matches(query)` | Method | Lazy `Signal<boolean>` for any breakpoint, `RssMediaFeature`, array (OR), or CSS query string. |
| `isAtLeast(bp)` / `isAtMost(bp)` | Method | Returns `Signal<boolean>` comparing against `bp`. |
| `observe(query)` | Method | Returns RxJS `Observable<boolean>` with `distinctUntilChanged()`. |
| `getMediaQuery()` | Method | Returns RxJS `Observable<RssMediaQuery>`. |
| `isOnMediaQuery(types)` | Method | Returns RxJS `Observable<boolean>` matching one or more breakpoints. |
| `startMonitoring(target?)` / `stopMonitoring()` | Method | Syncs/removes responsive CSS classes on `document.body` (or custom element). |
| `getClassName(bp?)` | Method | Returns CSS class mapped to `bp` (or active breakpoint), including `classPrefix`. |
| `getConfig()` | Method | Returns the resolved immutable `RssMediaQueryConfig`. |

---

## 🧩 Directives API (`[rssMediaQuery]` & `*rssMediaIf`)

| Directive | Member | Kind | Type / Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `[rssMediaQuery]` | `exportAs` | Template ref | `'rssMediaQuery'` | Exposes `current()`, `snapshot()`, and `mediaQuery` in templates. |
| | `applyClasses` | Input | `boolean` (`true`) | Syncs the active breakpoint CSS class (`xsmall`..`xlarge`) onto the host element. |
| | `applyStateClasses` | Input | `boolean \| undefined` | Overrides global `applyStateClasses` (`mobile`, `tablet`, `desktop`, `touch`, `portrait`, `landscape`). |
| | `mediaQueryChange` | Output | `RssMediaQuery` | Emits whenever the active breakpoint changes. |
| | `isMobileChange` | Output | `boolean` | Emits when entering/leaving mobile breakpoints. |
| | `isTouchChange` | Output | `boolean` | Emits when touch capability changes. |
| | `orientationChange` | Output | `RssMediaOrientation` | Emits when switching between `'portrait'` and `'landscape'`. |
| | `snapshotChange` | Output | `RssMediaQuerySnapshot` | Emits the full core snapshot on any layout change. |
| `*rssMediaIf` | `rssMediaIf` | Input (req.) | `RssMediaQueryInput` | Breakpoint, `RssMediaFeature`, array (OR), or raw CSS media query. |
| | `rssMediaIfElse` | Input | `TemplateRef \| null` | Optional fallback template rendered when the query does not match. |

---

## ⚙️ Configuration Reference (`provideRssMediaQuery`)

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `preset` | `'material' \| 'tailwind' \| 'bootstrap'` | `'material'` | Active breakpoint scale preset. |
| `breakpoints` | `Partial<RssMediaBreakpointsMap>` | `undefined` | Custom CSS query overrides merged onto the active preset. |
| `mobileBreakpoints` | `readonly RssMediaQuery[]` | `[XSmall, Small]` | Breakpoints treated as mobile. |
| `tabletBreakpoints` | `readonly RssMediaQuery[]` | `[Medium]` | Breakpoints treated as tablet. |
| `desktopBreakpoints` | `readonly RssMediaQuery[]` | `[Large, XLarge]` | Breakpoints treated as desktop. |
| `classPrefix` | `string` | `''` | Optional prefix prepended to breakpoint & state classes (e.g. `'mq-'` → `mq-small`, `mq-mobile`). |
| `classMap` | `RssMediaClassMap` | `xsmall`..`xlarge` | CSS class applied per breakpoint. |
| `applyStateClasses` | `boolean` | `true` | Adds `mobile`, `tablet`, `desktop`, `touch`, `portrait`, `landscape`. |
| `autoStartBodyMonitoring` | `boolean` | `false` | Automatically monitors `document.body` on app startup. |
| `ssrFallbackBreakpoint` | `RssMediaQuery` | `RssMediaQuery.Large` | Breakpoint returned during SSR / non-browser execution. |

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-media-query/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
