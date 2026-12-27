<div align="center">
  <img src="./public/img/logo-full.png" alt="RSS Angular Components" width="240" />
  <h1>RSS Angular Components</h1>
  <p><strong>Open-source Angular libraries monorepo &amp; interactive playground under the <code>@rssbr/*</code> scope — Signals, SSR-safe, Zoneless, and 95%+ test coverage</strong></p>

  <p><a href="./README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-components/)
  [![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SCSS](https://img.shields.io/badge/Sass-SCSS-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
  [![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

## 📚 Available Libraries

| Library | Version | NPM | Description |
| :--- |:--------| :--- | :--- |
| **`rss-state-store`** | `2.0.1` | [![npm](https://img.shields.io/badge/npm-@rssbr/state--store-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/state-store) | Lightweight SSR-safe reactive state management (Signals + RxJS) with persistence, TTL & cross-tab sync (Angular 17+). |
| **`rss-audio`** | `1.0.1` | [![npm](https://img.shields.io/badge/npm-@rssbr/audio-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/audio) | Zero-dependency SSR-safe Angular audio & Web Audio API synthesizer with Signals, global mute/volume sync, throttling, and built-in presets (Angular 17+). |

## 📂 Workspace Structure

The project is organized to separate infrastructure libraries from demonstration applications:

### 🏗️ Libraries (`/projects`)
* **`rss-state-store`**: Core library for reactive state management available in the `@rssbr` scope.
* **`rss-audio`**: Zero-dependency audio playback and Web Audio API synthesizer library available in the `@rssbr` scope.

### 🖥️ Demo Application (`/src/app`)
* **`pages/`**: Pages dedicated to testing functionalities in real-time.
  * `state-store-page`: Practical demonstration of the state library.
  * `audio-page`: Interactive Web Audio soundboard, volume/mute controls, and custom synth playground.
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

# Run all workspace tests (demo app + libraries)
npx ng test --watch=false

# Build library packages (APF)
npm run build:lib:rss-state-store
npm run build:lib:rss-audio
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
