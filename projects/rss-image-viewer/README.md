<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-image-viewer/logo.png" alt="@rssbr/image-viewer" width="180" />
</div>

# @rssbr/image-viewer 🖼️

![npm version](https://img.shields.io/badge/version-1.0.3-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/image--viewer-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/image-viewer)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/image-viewer?lang=en)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-image-viewer/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-image-viewer/README.pt-br.md">Leia em Português (PT-BR)</a></p>

Zero-dependency, SSR-safe Angular image gallery, **e-commerce hover magnifier lens**, and **fullscreen lightbox** component powered by **Signals**, with multi-position thumbnails, wheel & button zoom, 90° rotation, 60 FPS pointer drag-to-pan (`[rssDraggable]`), and full keyboard accessibility.

## Features

- **Zero runtime dependencies** (only `@angular/core` and `@angular/common >=17.0.0 <23.0.0` peer dependencies — no Angular Material or Bootstrap required).
- **Hover Magnifier Lens:** accurate `getBoundingClientRect()` loupe & side zoom preview window with configurable scale (`magnifierScale`).
- **Flexible Thumbnails:** place the thumbnail rail at `left`, `right`, `bottom`, `top`, or `none`, with previous/next navigation and smooth scrolling.
- **Fullscreen Lightbox (`<rss-image-lightbox>`):** declarative overlay (no deprecated `ComponentFactoryResolver` or memory leaks) with button/mouse-wheel zoom, 90° rotation, 60 FPS pointer drag-to-pan (`translate3d`), and keyboard shortcuts (`Esc`, `←`, `→`, `+`, `-`, `R`, `0`).
- **Reusable `[rssDraggable]` & `[rssDraggableHandle]` directives (`cdkDrag`-style, zero CDK):** exported standalone directives built on Pointer Events with automatic `translate3d` positioning, boundary clamping (`rssDraggableBoundary`), axis locking (`rssDraggableLockAxis`), drag handles, pointer capture, and lifecycle outputs (`dragStarted`, `dragMoved`, `dragEnded`, `positionChange`).
- **Themeable & SSR-safe:** inline SVG icons + CSS Custom Properties (`--rss-iv-surface`, `--rss-iv-border`, `--rss-iv-accent`, `--rss-iv-text`) and `isPlatformBrowser` guards.

## Installation

```bash
npm install @rssbr/image-viewer
```

## Quick Start

```ts
import { Component, signal } from '@angular/core';
import { RssImageItem, RssImageViewerComponent } from '@rssbr/image-viewer';

@Component({
  selector: 'app-product-gallery',
  imports: [RssImageViewerComponent],
  template: `
    <rss-image-viewer
      [images]="images"
      [(selectedIndex)]="selectedIndex"
      size="medium"
      thumbnailPosition="left"
      magnifierPosition="right"
      [enableMagnifier]="true"
      [magnifierScale]="2.5"
      [enableLightbox]="true"
      [enableRotate]="true"
    />
  `,
})
export class ProductGalleryComponent {
  protected readonly selectedIndex = signal(0);
  protected readonly images: readonly RssImageItem[] = [
    { src: '/assets/photo-1.jpg', title: 'Front View' },
    { src: '/assets/photo-2.jpg', title: 'Side View' },
  ];
}
```

## Inputs & Outputs (`<rss-image-viewer>`)

| Name | Kind | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `images` | `input` | `readonly RssImageItem[]` | `[]` | Gallery items (`src`, optional `title`, `alt`, `thumbnailSrc`). |
| `selectedIndex` | `model` | `number` | `0` | Two-way bindable active image index (`[(selectedIndex)]`). |
| `size` | `input` | `'small' \| 'medium' \| 'large' \| 'responsive'` | `'medium'` | Viewer stage dimensions preset or fluid container width. |
| `thumbnailPosition` | `input` | `'left' \| 'right' \| 'bottom' \| 'top' \| 'none'` | `'left'` | Thumbnail rail placement. |
| `enableMagnifier` | `input` | `boolean` | `true` | Enables hover magnifier lens & zoomed preview window. |
| `magnifierPosition` | `input` | `'right' \| 'left' \| 'top' \| 'bottom' \| 'inside'` | `'right'` | Placement of the zoomed preview box in normal view (`inside` zooms inline within the stage). |
| `magnifierScale` | `input` | `number` | `2.5` | Zoom multiplier for the hover magnifier preview. |
| `enableLightbox` | `input` | `boolean` | `true` | Opens fullscreen lightbox when clicking the main image. |
| `enableRotate` | `input` | `boolean` | `true` | Shows ±90° rotation buttons and enables `R` shortcut. |
| `imageSelected` | `output` | `RssImageItem` | — | Emitted when the active image changes. |
| `lightboxOpened` | `output` | `RssImageItem` | — | Emitted when the lightbox opens. |
| `lightboxClosed` | `output` | `void` | — | Emitted when the lightbox closes. |

## Standalone Drag Directive (`[rssDraggable]` & `[rssDraggableHandle]`)

Inspired by Angular CDK's `cdkDrag` without requiring `@angular/cdk` or `@angular/material`:

```html
<div class="drag-zone">
  <div
    rssDraggable
    #drag="rssDraggable"
    rssDraggableBoundary=".drag-zone"
    [rssDraggableLockAxis]="null"
    (dragEnded)="onDrop($event)"
  >
    <div rssDraggableHandle>Drag by header</div>
    <p>Position: ({{ drag.position().x }}, {{ drag.position().y }})</p>
  </div>
</div>
```

| Name | Kind | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `rssDraggableDisabled` | `input` | `boolean` | `false` | Disables dragging and resets position to `{ x: 0, y: 0 }`. |
| `rssDraggableBoundary` | `input` | `string \| HTMLElement \| null` | `null` | Constrains movement inside a CSS selector ancestor (via `.closest()`) or an `HTMLElement`. |
| `rssDraggableLockAxis` | `input` | `'x' \| 'y' \| null` | `null` | Locks movement strictly to horizontal (`'x'`) or vertical (`'y'`) axis. |
| `rssDraggableAutoTransform` | `input` | `boolean` | `true` | Automatically applies `translate3d(x, y, 0)` to the host (set `false` when composing custom transforms). |
| `positionChange` | `output` | `RssPoint` | — | Emits `{ x, y }` on every position update. |
| `dragStarted` / `dragMoved` / `dragEnded` | `output` | `RssDragEvent` | — | Lifecycle events carrying `{ position, delta }`. |
| `setPosition(point)` / `reset()` | method | `void` | — | Programmatically moves or resets the draggable element (exported as `exportAs: 'rssDraggable'`). |

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-image-viewer/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
