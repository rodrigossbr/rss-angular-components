<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-components/master/projects/rss-camera/logo.png" alt="@rssbr/camera" width="180" />
</div>

# @rssbr/camera 📷

![npm version](https://img.shields.io/badge/version-1.0.0-blue)
[![npm](https://img.shields.io/badge/npm-@rssbr/camera-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/camera)
[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-components/camera)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-components/blob/master/projects/rss-camera/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-components/blob/master/projects/rss-camera/README.md">Read in English</a></p>

Biblioteca Angular zero-dependency e SSR-safe para **câmera WebRTC e captura em tela cheia** com **Signals**, troca de câmeras frontal/traseira e múltiplos dispositivos, **overlays SVG embutidos** (`document`, `card`, `selfie`, `grid`), temporizador com contagem regressiva, efeito flash, lanterna, pré-visualização com confirmação e processamento via Canvas (`RssImageProcessorService`).

## Recursos

- **Zero dependências em runtime** (apenas `@angular/core` e `@angular/common >=17.0.0 <23.0.0` — sem Angular Material nem CDK).
- **Modos Inline e Tela Cheia (`<rss-camera>`):** incorpore em qualquer layout ou ative `[fullscreen]="true"` para um modal declarativo em tela cheia (sem `ComponentFactoryResolver` nem vazamentos de memória).
- **Serviço Headless Reativo (`RssCameraService`):** expõe `status`, `devices`, `activeDeviceId`, `facingMode`, `orientation`, `torchSupported`, `torchEnabled` e `error` via Signals com liberação automática das tracks no `DestroyRef`.
- **Overlays SVG Embutidos (`<rss-camera-overlay>`):** `document`, `card`, `selfie`, `grid`, imagem customizada (`overlayUrl`) ou projeção via `ng-content` — sem depender de PNGs externos.
- **Processamento em Canvas (`RssImageProcessorService`):** gera `RssCameraCapture` (`dataUrl`, `blob`, `width`, `height`, `mimeType`, `timestamp`) em `image/jpeg`, `image/png` ou `image/webp` com recorte proporcional, redimensionamento e espelhamento de selfie.
- **Acessível & SSR-Safe:** controles SVG inline, atalhos de teclado (`Espaço`/`Enter` para fotografar, `Esc` para fechar em tela cheia), proteção `isPlatformBrowser` e variáveis CSS (`--rss-cam-*`).

## Instalação

```bash
npm install @rssbr/camera
```

## Uso Rápido

```ts
import { Component, signal } from '@angular/core';
import { RssCameraCapture, RssCameraComponent } from '@rssbr/camera';

@Component({
  selector: 'app-captura-documento',
  imports: [RssCameraComponent],
  template: `
    <rss-camera
      [fullscreen]="false"
      [(facingMode)]="facingMode"
      overlay="document"
      [countdownSeconds]="3"
      [requireConfirmation]="true"
      imageFormat="image/jpeg"
      (captured)="onCaptured($event)"
    />
  `,
})
export class CapturaDocumentoComponent {
  protected readonly facingMode = signal<'environment' | 'user'>('environment');

  protected onCaptured(shot: RssCameraCapture): void {
    console.log('Foto capturada:', shot.width, shot.height, shot.blob);
  }
}
```

## Licença

MIT © [Rodrigo S. Santos](https://github.com/rodrigossbr)
