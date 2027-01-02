<div align="center">
  <img src="./public/img/logo-full.png" alt="RSS Angular Libs" width="240" />
  <h1>RSS Angular Libs</h1>
  <p><strong>Open-source Angular libraries monorepo &amp; interactive playground under the <code>@rssbr/*</code> scope — Signals, SSR-safe, Zoneless, and 95%+ test coverage</strong></p>

  <p><a href="./README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/?lang=en)
  [![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SCSS](https://img.shields.io/badge/Sass-SCSS-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
  [![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

## 📚 Available Libraries

| Library&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | Version | Description & Links |
| :--- | :---: | :--- |
| [**`rss-state-store`**](./projects/rss-state-store/README.md) | `2.0.3` | Lightweight SSR-safe reactive state management (Signals + RxJS) with persistence, TTL & cross-tab sync (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/state-store?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/state--store-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/state-store) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-state-store/README.md) |
| [**`rss-audio`**](./projects/rss-audio/README.md) | `1.0.3` | Zero-dependency SSR-safe Angular audio & Web Audio API synthesizer with Signals, global mute/volume sync, throttling, and built-in presets (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/audio?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/audio-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/audio) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-audio/README.md) |
| [**`rss-image-viewer`**](./projects/rss-image-viewer/README.md) | `1.0.5` | Zero-dependency SSR-safe Angular image gallery, configurable hover magnifier (`magnifierPosition`), fullscreen lightbox, 90° rotation, 60 FPS pointer pan, and `cdkDrag`-style `[rssDraggable]` directive (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/image-viewer?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/image--viewer-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/image-viewer) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-image-viewer/README.md) |
| [**`rss-camera`**](./projects/rss-camera/README.md) | `1.0.3` | Zero-dependency SSR-safe Angular WebRTC camera & fullscreen capture library with Signals, front/rear switching, 11 proportional overlays + custom `overlayUrl`/`ng-content`, countdown timer, torch, and Canvas processing (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/camera?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/camera-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/camera) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-camera/README.md) |
| [**`rss-credit-card`**](./projects/rss-credit-card/README.md) | `1.0.2` | Zero-dependency SSR-safe Angular 3D credit card preview & payment form with Signals, automatic brand detection & dynamic themes (Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners, JCB), smooth CVV flip, native masks, Luhn validation, and `ControlValueAccessor` (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/credit-card?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/credit--card-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/credit-card) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-credit-card/README.md) |
| [**`rss-i18n-translate`**](./projects/rss-i18n-translate/README.md) | `1.1.0` | Zero-dependency SSR-safe Angular internationalization (i18n) powered by Signals, per-language TypeScript dictionary classes (`RssI18nDictionary`) with lazy code-splitting, IDE autocomplete (`RssI18nSchema`), built-in pluralization (`Intl.PluralRules`), integrity checks, `{{param}}` interpolation, fallback, and `\| i18nTranslate` pipe (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/i18n-translate?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/i18n--translate-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/i18n-translate) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-i18n-translate/README.md) |
| [**`rss-media-query`**](./projects/rss-media-query/README.md) | `1.0.0` | Zero-dependency SSR-safe Angular responsive media query & breakpoint detection powered by native `window.matchMedia()`, Signals, RxJS, Material/Tailwind/Bootstrap presets, touch/pointer/orientation/preference helpers, `[rssMediaQuery]` and `*rssMediaIf` directives (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/media-query?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/media--query-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/media-query) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-media-query/README.md) |
| [**`rss-drag-drop`**](./projects/rss-drag-drop/README.md) | `1.0.0` | Zero-dependency SSR-safe Angular drag-and-drop & free-drag library powered by Pointer Events and Signals with `[rssDrag]`, `[rssDragHandle]`, `[rssDropList]`, drop zones, sortable lists, and Kanban transfers (Angular 17+).<br><br>[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/drag-drop?lang=en) [![npm](https://img.shields.io/badge/npm-@rssbr/drag--drop-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/drag-drop) [![GitHub](https://img.shields.io/badge/GitHub-README-181717?style=flat-square&logo=github&logoColor=white)](./projects/rss-drag-drop/README.md) |

## 📂 Workspace Structure

The project is organized to separate infrastructure libraries from demonstration applications:

### 🏗️ Libraries (`/projects`)
* [**`rss-state-store`**](./projects/rss-state-store/README.md): Core library for reactive state management available in the `@rssbr` scope.
* [**`rss-audio`**](./projects/rss-audio/README.md): Zero-dependency audio playback and Web Audio API synthesizer library available in the `@rssbr` scope.
* [**`rss-image-viewer`**](./projects/rss-image-viewer/README.md): Zero-dependency image viewer, hover magnifier, and fullscreen lightbox library available in the `@rssbr` scope.
* [**`rss-camera`**](./projects/rss-camera/README.md): Zero-dependency WebRTC camera and fullscreen capture library with SVG overlays and Canvas processing available in the `@rssbr` scope.
* [**`rss-credit-card`**](./projects/rss-credit-card/README.md): Zero-dependency 3D credit card preview and plug-and-play payment form with dynamic brand themes, CVV flip, Luhn validation, and `ControlValueAccessor` available in the `@rssbr` scope.
* [**`rss-i18n-translate`**](./projects/rss-i18n-translate/README.md): Zero-dependency Signals-first i18n library with per-language TypeScript dictionary classes (`RssI18nDictionary`), lazy code-splitting, IDE autocomplete (`RssI18nSchema`), built-in pluralization (`Intl.PluralRules`), integrity checks, interpolation, fallback, and `| i18nTranslate` pipe available in the `@rssbr` scope.
* [**`rss-media-query`**](./projects/rss-media-query/README.md): Zero-dependency Signals-first responsive media query & breakpoint detection library powered by native `window.matchMedia()` (no Material/CDK) with `[rssMediaQuery]` and `*rssMediaIf` directives available in the `@rssbr` scope.
* [**`rss-drag-drop`**](./projects/rss-drag-drop/README.md): Zero-dependency Pointer Events & Signals drag-and-drop library supporting free drag, handles, boundaries, grid snapping, drop zones, sortable lists, and Kanban boards available in the `@rssbr` scope.

### 🖥️ Demo Application (`/src/app`)
* **`pages/`**: Pages dedicated to testing functionalities in real-time.
  * `state-store-page`: Practical demonstration of the state library.
  * `audio-page`: Interactive Web Audio soundboard, volume/mute controls, and custom synth playground.
  * `image-viewer-page`: Interactive gallery, hover magnifier lens, lightbox, and `[rssDraggable]` playground.
  * `camera-page`: Interactive WebRTC camera & simulated stream playground integrated with `@rssbr/audio` and `@rssbr/image-viewer`.
  * `credit-card-page`: Interactive 3D credit card & payment form playground with one-click Luhn-valid test presets for all supported brands.
  * `i18n-translate-page`: Interactive `@rssbr/i18n-translate` playground using per-language TypeScript dictionary classes (`pt.i18n.ts`, `en.i18n.ts`, `es.i18n.ts`), live interpolation, built-in pluralization (`Intl.PluralRules`), `select()`, `hasKey()`, fallback, `| i18nTranslate` pipe, integrity validation, and runtime registration.
  * `media-query-page`: Interactive `@rssbr/media-query` playground with live viewport/touch/orientation/preference inspector, `<body>` monitoring toggle, `[rssMediaQuery]` host sandbox, `*rssMediaIf` conditional blocks, and custom CSS query tester.
  * `drag-drop-page`: Interactive `@rssbr/drag-drop` playground featuring free-drag sandbox (boundary, axis lock, grid snap, threshold, handle), drop zone with predicate, sortable list (vertical/horizontal), and 3-column Kanban board.
  * `home-page` / `welcome-page`: Initial navigation interfaces.
* **`shared/`**: Reusable support components within the demo, such as `json-section`.

---

## 🛠️ Core Technologies

* **Angular 21**: Using the latest features like *Standalone Components* and the new *Control Flow* (`@if`, `@for`).
* **Vitest**: Next-generation testing framework, offering ultra-fast execution.
* **RxJS**: Management of asynchronous streams and reactive states.
* **SCSS**: Modular and advanced styling.

---

## 🚀 Running the Application

Use the commands below to manage the workspace through the terminal:

### Main Project (Demo)
  ```bash
     # Start the development server for the demo app
     npm start
  ```

## 🧪 Quality and Testing

Code quality is enforced with strict ESLint (`typescript-eslint` + `angular-eslint`) and Vitest with V8 coverage thresholds:

```bash
# Lint libraries and demo app with strict TypeScript & Angular rules
npm run lint

# Run library tests with coverage reports
npm run test:coverage:rss-state-store
npm run test:coverage:rss-audio
npm run test:coverage:rss-image-viewer
npm run test:coverage:rss-camera
npm run test:coverage:rss-credit-card
npm run test:coverage:rss-i18n-translate
npm run test:coverage:rss-media-query
npm run test:coverage:rss-drag-drop

# Run all workspace tests (demo app + libraries)
npx ng test --watch=false

# Build library packages (APF)
npm run build:lib:rss-state-store
npm run build:lib:rss-audio
npm run build:lib:rss-image-viewer
npm run build:lib:rss-camera
npm run build:lib:rss-credit-card
npm run build:lib:rss-i18n-translate
```

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
