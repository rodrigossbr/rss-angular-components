<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-audio/logo.png" alt="@rssbr/audio" width="220" />
</div>

# @rssbr/audio 🔊

![npm version](https://img.shields.io/badge/version-1.0.3-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/audio-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/audio)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/audio?lang=en)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-audio/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-audio/README.pt-br.md">Leia em Português (PT-BR)</a></p>

Zero-dependency, SSR-safe Angular audio and **Web Audio API synthesizer** library powered by **Signals**, with global mute/volume persistence, cross-tab synchronization, per-action throttling, and built-in UI & retro sound presets.

## Features

- **Zero runtime dependencies** (only `@angular/core` and `@angular/common >=17.0.0 <23.0.0` peer dependencies).
- **Dual engine:** play standard audio files (`HTMLAudioElement`) or synthesize sounds natively with the **Web Audio API** (oscillators, frequency ramps, delays, and filtered white noise).
- **Signals-first global state (`AudioSettingsService`):** reactive `isMuted()` and `volume()` signals persisted to `localStorage`, `sessionStorage`, or `memory`, with automatic cross-tab sync.
- **Built-in presets (`AUDIO_PRESETS` & `AudioPlayerService`):** `click`, `pop`, `success`, `warning`, `error`, `notification`, `coin`, `laser`, `explosion`, `levelUp`.
- **Per-action throttling (`throttleMs`):** prevents sound flooding for continuous events (e.g. alerts, rapid hover/scroll feedback).
- **SSR & Zoneless ready:** safely no-ops on the server (`isPlatformBrowser`) and cleans up `AudioContext` on destroy.

## Installation

```bash
npm install @rssbr/audio
```

## Quick Start

### 1. Optional global configuration (`app.config.ts`)

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRssAudio } from '@rssbr/audio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRssAudio({
      storage: 'local', // 'local' | 'session' | 'memory'
      storageKey: 'my-app:audio',
      syncTabs: true,
      defaultMuted: false,
      defaultVolume: 0.9,
    }),
  ],
};
```

### 2. Instant playback with built-in presets (`AudioPlayerService`)

```ts
import { Component, inject } from '@angular/core';
import { AudioPlayerService } from '@rssbr/audio';

@Component({
  selector: 'app-toolbar',
  template: `
    <button type="button" (click)="audio.play('success')">Save</button>
    <button type="button" (click)="audio.toggleMute()">
      {{ audio.isMuted() ? 'Unmute' : 'Mute' }}
    </button>
  `,
})
export class ToolbarComponent {
  protected readonly audio = inject(AudioPlayerService);
}
```

### 3. Typed custom audio service (`AudioService<T>`)

```ts
import { Injectable } from '@angular/core';
import { AUDIO_PRESETS, AudioDefinitions, AudioService } from '@rssbr/audio';

export type GameSound = 'shoot' | 'explode' | 'lowFuel' | 'music';

@Injectable({ providedIn: 'root' })
export class GameAudioService extends AudioService<GameSound> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<GameSound> {
    return {
      actions: [
        { action: 'shoot', synth: AUDIO_PRESETS.laser },
        { action: 'explode', synth: AUDIO_PRESETS.explosion },
        { action: 'lowFuel', synth: AUDIO_PRESETS.warning, throttleMs: 900 },
        { action: 'music', path: 'assets/sounds/theme.ogg', volume: 0.5, loop: true },
      ],
    };
  }
}
```

## API Overview

| Symbol | Description |
| :--- | :--- |
| `AudioService<T>` | Abstract base class for strongly-typed audio services supporting file and synth actions. |
| `AudioPlayerService` | Ready-to-inject singleton preloaded with all 10 `AUDIO_PRESETS`. |
| `AudioSettingsService` | Global reactive state (`isMuted`, `volume`, `state`) with storage persistence and tab sync. |
| `provideRssAudio(config)` | Configures storage type, key, cross-tab sync, and default mute/volume at bootstrap. |
| `AUDIO_PRESETS` | Collection of 10 Web Audio `SynthSound` definitions ready for UI and arcade apps. |

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-audio/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
