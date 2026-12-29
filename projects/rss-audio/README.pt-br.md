<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-audio/logo.png" alt="@rssbr/audio" width="220" />
</div>

# @rssbr/audio 🔊

![npm version](https://img.shields.io/badge/version-1.0.3-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/audio-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/audio)
[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/audio?lang=pt)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-audio/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-audio/README.md">Read in English</a></p>

Biblioteca Angular **zero-dependency** e **SSR-safe** para reprodução de áudio e síntese via **Web Audio API** com **Signals**, persistência global de mute/volume, sincronização entre abas, throttling por ação e presets prontos para UI e jogos retrô.

## Recursos

- **Zero dependências externas em runtime** (apenas peer dependencies `@angular/core` e `@angular/common >=17.0.0 <23.0.0`).
- **Motor híbrido:** reproduz arquivos de áudio (`HTMLAudioElement`) ou sintetiza sons nativamente com a **Web Audio API** (osciladores, rampas de frequência, delays e ruído filtrado).
- **Estado global com Signals (`AudioSettingsService`):** `isMuted()` e `volume()` persistidos em `localStorage`, `sessionStorage` ou `memory`, com sincronização automática entre abas.
- **Presets integrados (`AUDIO_PRESETS` e `AudioPlayerService`):** `click`, `pop`, `success`, `warning`, `error`, `notification`, `coin`, `laser`, `explosion`, `levelUp`.
- **Throttling por ação (`throttleMs`):** evita sobreposição excessiva em eventos contínuos (como alertas ou interações rápidas).
- **Pronta para SSR e Zoneless:** ignora chamadas com segurança no servidor (`isPlatformBrowser`) e fecha o `AudioContext` no `ngOnDestroy`.

## Instalação

```bash
npm install @rssbr/audio
```

## Uso Rápido

### 1. Configuração global opcional (`app.config.ts`)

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

### 2. Reprodução imediata com presets (`AudioPlayerService`)

```ts
import { Component, inject } from '@angular/core';
import { AudioPlayerService } from '@rssbr/audio';

@Component({
  selector: 'app-toolbar',
  template: `
    <button type="button" (click)="audio.play('success')">Salvar</button>
    <button type="button" (click)="audio.toggleMute()">
      {{ audio.isMuted() ? 'Ativar Som' : 'Silenciar' }}
    </button>
  `,
})
export class ToolbarComponent {
  protected readonly audio = inject(AudioPlayerService);
}
```

### 3. Serviço de áudio tipado estendendo `AudioService<T>`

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

## Visão Geral da API

| Símbolo | Descrição |
| :--- | :--- |
| `AudioService<T>` | Classe base abstrata para serviços tipados com suporte a arquivos e síntese Web Audio. |
| `AudioPlayerService` | Singleton pronto para injeção já carregado com os 10 `AUDIO_PRESETS`. |
| `AudioSettingsService` | Estado global reativo (`isMuted`, `volume`, `state`) com persistência e sync entre abas. |
| `provideRssAudio(config)` | Configura storage, chave, sync entre abas e mute/volume iniciais no bootstrap. |
| `AUDIO_PRESETS` | Coleção de 10 definições `SynthSound` prontas para apps de UI e arcade. |

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-audio/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
