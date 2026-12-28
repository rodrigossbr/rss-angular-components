<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-components/master/projects/rss-image-viewer/logo.png" alt="@rssbr/image-viewer" width="180" />
</div>

# @rssbr/image-viewer 🖼️

![npm version](https://img.shields.io/badge/version-1.0.0-blue)
[![npm](https://img.shields.io/badge/npm-@rssbr/image--viewer-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/image-viewer)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-components/image-viewer)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-components/blob/master/projects/rss-image-viewer/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-components/blob/master/projects/rss-image-viewer/README.pt-br.md">Leia em Português (PT-BR)</a></p>

Zero-dependency, SSR-safe Angular image gallery, **e-commerce hover magnifier lens**, and **fullscreen lightbox** component powered by **Signals**, with multi-position thumbnails, wheel & button zoom, 90° rotation, 60 FPS pointer drag-to-pan (`[rssDraggable]`), and full keyboard accessibility.

## Features

- **Zero runtime dependencies** (only `@angular/core` and `@angular/common >=17.0.0 <23.0.0` peer dependencies — no Angular Material or Bootstrap required).
- **Hover Magnifier Lens:** accurate `getBoundingClientRect()` loupe & side zoom preview window with configurable scale (`magnifierScale`).
- **Flexible Thumbnails:** place the thumbnail rail at `left`, `right`, `bottom`, `top`, or `none`, with previous/next navigation and smooth scrolling.
- **Fullscreen Lightbox (`<rss-image-lightbox>`):** declarative overlay (no deprecated `ComponentFactoryResolver` or memory leaks) with button/mouse-wheel zoom, 90° rotation, 60 FPS pointer drag-to-pan (`translate3d`), and keyboard shortcuts (`Esc`, `←`, `→`, `+`, `-`, `R`, `0`).
- **Reusable `[rssDraggable]` directive:** exported standalone directive built on Pointer Events for mouse and touch.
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
| `magnifierScale` | `input` | `number` | `2.5` | Zoom multiplier for the hover magnifier preview. |
| `enableLightbox` | `input` | `boolean` | `true` | Opens fullscreen lightbox when clicking the main image. |
| `enableRotate` | `input` | `boolean` | `true` | Shows ±90° rotation buttons and enables `R` shortcut. |
| `imageSelected` | `output` | `RssImageItem` | — | Emitted when the active image changes. |
| `lightboxOpened` | `output` | `RssImageItem` | — | Emitted when the lightbox opens. |
| `lightboxClosed` | `output` | `void` | — | Emitted when the lightbox closes. |

## License

MIT © [Rodrigo S. Santos](https://github.com/rodrigossbr)
