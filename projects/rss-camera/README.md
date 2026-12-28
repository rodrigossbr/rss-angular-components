<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-components/master/projects/rss-camera/logo.png" alt="@rssbr/camera" width="180" />
</div>

# @rssbr/camera 📷

![npm version](https://img.shields.io/badge/version-1.0.0-blue)
[![npm](https://img.shields.io/badge/npm-@rssbr/camera-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/camera)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-components/camera)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-components/blob/master/projects/rss-camera/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-components/blob/master/projects/rss-camera/README.pt-br.md">Leia em Português (PT-BR)</a></p>

Zero-dependency, SSR-safe Angular **WebRTC camera & fullscreen capture** library powered by **Signals**, featuring front/rear & multi-device switching, built-in **SVG framing overlays** (`document`, `card`, `selfie`, `grid`), countdown timer, visual shutter flash, torch control, confirmation preview, and Canvas crop/resize processing (`RssImageProcessorService`).

## Features

- **Zero runtime dependencies** (only `@angular/core` and `@angular/common >=17.0.0 <23.0.0` peer dependencies — no Angular Material or CDK required).
- **Inline & Fullscreen Modes (`<rss-camera>`):** embed directly in any layout or toggle `[fullscreen]="true"` for a declarative full-viewport capture modal (no `ComponentFactoryResolver` or memory leaks).
- **Headless Reactive Service (`RssCameraService`):** manage `status`, `devices`, `activeDeviceId`, `facingMode`, `orientation`, `torchSupported`, `torchEnabled`, and typed `error` via Angular Signals with automatic `DestroyRef` track cleanup.
- **Built-in SVG Framing Overlays (`<rss-camera-overlay>`):** `document`, `card`, `selfie`, `grid`, custom `overlayUrl`, or projected `ng-content` — zero external image assets required.
- **Capture Processing (`RssImageProcessorService`):** exports `RssCameraCapture` (`dataUrl`, `blob`, `width`, `height`, `mimeType`, `timestamp`) in `image/jpeg`, `image/png`, or `image/webp` with proportional center crop, max-dimension scaling, and selfie mirroring.
- **Accessible & SSR-Safe:** inline SVG controls, keyboard shortcuts (`Space`/`Enter` capture, `Esc` close in fullscreen), `isPlatformBrowser` guards, and CSS Custom Properties (`--rss-cam-surface`, `--rss-cam-border`, `--rss-cam-accent`, `--rss-cam-text`).

## Installation

```bash
npm install @rssbr/camera
```

## Quick Start

```ts
import { Component, signal } from '@angular/core';
import { RssCameraCapture, RssCameraComponent } from '@rssbr/camera';

@Component({
  selector: 'app-document-capture',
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
export class DocumentCaptureComponent {
  protected readonly facingMode = signal<'environment' | 'user'>('environment');

  protected onCaptured(shot: RssCameraCapture): void {
    console.log('Captured:', shot.width, shot.height, shot.blob);
  }
}
```

## Inputs & Outputs (`<rss-camera>`)

| Name | Kind | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `fullscreen` | `input` | `boolean` | `false` | Renders the camera as a fixed full-viewport dialog overlay. |
| `autoStart` | `input` | `boolean` | `false` | Automatically requests camera access when the component initializes. |
| `facingMode` | `model` | `'environment' \| 'user'` | `'environment'` | Two-way bindable camera lens direction (`[(facingMode)]`). |
| `overlay` | `input` | `'none' \| 'document' \| 'card' \| 'selfie' \| 'grid'` | `'none'` | Built-in SVG framing overlay rendered over the live feed. |
| `overlayUrl` | `input` | `string \| null` | `null` | Optional custom overlay image URL. |
| `overlayHint` | `input` | `string \| null` | `null` | Custom floating hint pill text (overrides default overlay hint). |
| `mirrorFrontCamera` | `input` | `boolean` | `true` | Horizontally mirrors live preview and captured photo when using `'user'` camera. |
| `requireConfirmation` | `input` | `boolean` | `true` | Shows *Retake / Confirm* preview step before emitting `captured`. |
| `countdownSeconds` | `input` | `number` | `0` | Countdown timer in seconds before taking a picture (`0` = immediate). |
| `imageFormat` | `input` | `'image/jpeg' \| 'image/png' \| 'image/webp'` | `'image/jpeg'` | Output image MIME type. |
| `imageQuality` | `input` | `number` | `0.88` | Compression quality (`0.1` to `1.0`). |
| `maxWidth` / `maxHeight` | `input` | `number` | `1280` | Maximum captured output dimensions (aspect ratio preserved). |
| `captured` | `output` | `RssCameraCapture` | — | Emitted when a photo is confirmed (or immediately when `requireConfirmation` is `false`). |
| `shutter` | `output` | `void` | — | Emitted at the exact moment of capture (ideal for pairing with `@rssbr/audio`). |
| `cameraError` | `output` | `RssCameraError` | — | Emitted on permission denial, missing hardware, or media errors. |
| `closed` | `output` | `void` | — | Emitted when the user closes the camera. |

## License

MIT © [Rodrigo S. Santos](https://github.com/rodrigossbr)
