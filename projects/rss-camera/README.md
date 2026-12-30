<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-camera/logo.png" alt="@rssbr/camera" width="180" />
</div>

# @rssbr/camera 📷

![npm version](https://img.shields.io/badge/version-1.0.3-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/camera-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/camera)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/camera?lang=en)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-camera/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-camera/README.pt-br.md">Leia em Português (PT-BR)</a></p>

Zero-dependency, SSR-safe Angular **WebRTC camera & fullscreen capture** library powered by **Signals**, featuring front/rear & multi-device switching, **11 built-in proportional framing overlays** + custom/registerable `overlayUrl` and `ng-content`, countdown timer, visual shutter flash, torch control, confirmation preview, and Canvas crop/resize processing (`RssImageProcessorService`).

## Features

- **Zero runtime dependencies** (only `@angular/core` and `@angular/common >=17.0.0 <23.0.0` peer dependencies — no Angular Material or CDK required).
- **Inline & Fullscreen Modes (`<rss-camera>`):** embed directly in any layout or toggle `[fullscreen]="true"` for a declarative full-viewport capture modal (no `ComponentFactoryResolver` or memory leaks).
- **Headless Reactive Service (`RssCameraService`):** manage `status`, `devices`, `activeDeviceId`, `facingMode`, `orientation`, `torchSupported`, `torchEnabled`, and typed `error` via Angular Signals with automatic `DestroyRef` track cleanup.
- **11 Built-in Proportional Overlays (`<rss-camera-overlay>`):** ready-to-use frames for **Documents & KYC** (`document`, `cnh`, `card`, `passport`, `selfie`, `selfie-document`), **Electronics / Inspection** (`smartphone`, `tablet`, `notebook`), and **Utilities** (`qrcode`, `grid`), plus custom/database-backed `overlayUrl` or projected `ng-content`.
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
| `overlay` | `input` | `'none' \| 'document' \| 'cnh' \| 'card' \| 'passport' \| 'selfie' \| 'selfie-document' \| 'smartphone' \| 'tablet' \| 'notebook' \| 'qrcode' \| 'grid'` | `'none'` | Built-in proportional framing overlay rendered over the live feed. |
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
| `stopped` | `output` | `void` | — | Emitted when an active camera stream is stopped. |
| `cameraError` | `output` | `RssCameraError` | — | Emitted on permission denial, missing hardware, or media errors. |
| `closed` | `output` | `void` | — | Emitted when the user closes the camera. |

## Custom & Dynamic Overlays

Frames are **not** limited to the 11 built-in templates (`document`, `cnh`, `card`, `passport`, `selfie`, `selfie-document`, `smartphone`, `tablet`, `notebook`, `qrcode`, `grid`). You can customize or register overlays dynamically in two additional ways:

1. **Dynamic / Database-backed PNG, WebP, or SVG (`[overlayUrl]` + `[overlayHint]`):** load any transparent overlay from your backend, CMS, CDN, or local assets:

```html
<rss-camera
  [overlayUrl]="documentType.overlayUrl"
  [overlayHint]="documentType.hintText"
  (captured)="onCaptured($event)"
/>
```

2. **Full Angular Template Projection (`ng-content`):** project any custom SVG, HTML guide, watermark, or interactive indicator directly inside `<rss-camera>`:

```html
<rss-camera overlay="none" (captured)="onCaptured($event)">
  <div class="my-custom-guide">Align barcode inside the box</div>
</rss-camera>
```

### Specifications for Custom Overlay Images (`overlayUrl`)

Also exported programmatically via `RSS_CAMERA_OVERLAY_SPECS`:

| Requirement | Recommendation |
| :--- | :--- |
| **Supported Formats** | **SVG** (recommended — infinitely sharp on any screen), **PNG**, or **WebP** with alpha transparency. Avoid JPEG (no transparency). |
| **Recommended Resolution** | `1280×720 px` (landscape 16:9) or `1080×1920 px` (portrait 9:16), scaled via `object-fit: contain`. |
| **Maximum File Size** | Up to **150 KB** for raster PNG/WebP (SVG is typically `< 10 KB`). |
| **Safe Margin (Safe Zone)** | Keep **15% margin** clear around edges (top reserved for `overlayHint`, bottom for camera controls). |
| **Stroke & Contrast** | Use **2–4 px** strokes in bright/accent colors (white, cyan, emerald) with subtle dark framing so it stays legible in both bright and low-light scenes. |
| **Hosting & CORS** | URLs hosted on a CDN/API must allow standard `<img>` loading (avoid blocking `Cross-Origin-Resource-Policy`). |

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-camera/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
