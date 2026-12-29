<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-image-viewer/logo.png" alt="@rssbr/image-viewer" width="180" />
</div>

# @rssbr/image-viewer 🖼️

![npm version](https://img.shields.io/badge/version-1.0.4-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/image--viewer-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/image-viewer)
[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/image-viewer?lang=pt)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-image-viewer/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-image-viewer/README.md">Read in English</a></p>

Componente Angular zero-dependency e SSR-safe para **galeria de imagens**, **lupa magnifier estilo e-commerce no hover** e **lightbox em tela cheia** com **Signals**, miniaturas em 5 posições, zoom por botão e scroll do mouse, rotação 90°, arraste (pan) a 60 FPS (`[rssDraggable]`) e atalhos completos de teclado.

## Recursos

- **Zero dependências em runtime** (apenas `@angular/core` e `@angular/common >=17.0.0 <23.0.0` como peerDependencies — sem exigir Angular Material nem Bootstrap).
- **Lupa Magnifier no Hover:** cálculo preciso com `getBoundingClientRect()` e posição configurável do quadro ampliado (`right`, `left`, `top`, `bottom` ou `inside` dentro da própria imagem) com fator configurável (`magnifierScale`).
- **Miniaturas flexíveis:** posicione em `left`, `right`, `bottom`, `top` ou `none`, com navegação anterior/próximo e scroll suave.
- **Lightbox em Tela Cheia (`<rss-image-lightbox>`):** overlay declarativo (sem `ComponentFactoryResolver` nem vazamento de memória) com zoom por botão/scroll, rotação 90°, arraste suave via `translate3d` e teclado (`Esc`, `←`, `→`, `+`, `-`, `R`, `0`).
- **Diretivas `[rssDraggable]` e `[rssDraggableHandle]` (estilo `cdkDrag`, zero CDK):** diretivas standalone com Pointer Events, posicionamento automático via `translate3d`, contenção por limites (`rssDraggableBoundary`), trava de eixo (`rssDraggableLockAxis`), alça de arraste (`[rssDraggableHandle]`), `setPointerCapture` e eventos de ciclo de vida (`dragStarted`, `dragMoved`, `dragEnded`, `positionChange`).
- **Customizável & SSR-safe:** ícones SVG inline + variáveis CSS (`--rss-iv-surface`, `--rss-iv-border`, `--rss-iv-accent`, `--rss-iv-text`) e proteção `isPlatformBrowser`.

## Instalação

```bash
npm install @rssbr/image-viewer
```

## Uso Rápido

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
    { src: '/assets/foto-1.jpg', title: 'Vista Frontal' },
    { src: '/assets/foto-2.jpg', title: 'Vista Lateral' },
  ];
}
```

## Inputs & Outputs (`<rss-image-viewer>`)

| Nome | Tipo | Assinatura | Padrão | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `images` | `input` | `readonly RssImageItem[]` | `[]` | Itens da galeria (`src`, opcionais `title`, `alt`, `thumbnailSrc`). |
| `selectedIndex` | `model` | `number` | `0` | Índice ativo com two-way binding (`[(selectedIndex)]`). |
| `size` | `input` | `'small' \| 'medium' \| 'large' \| 'responsive'` | `'medium'` | Preset de dimensões do palco ou largura fluida (`responsive`). |
| `thumbnailPosition` | `input` | `'left' \| 'right' \| 'bottom' \| 'top' \| 'none'` | `'left'` | Posição da trilha de miniaturas. |
| `enableMagnifier` | `input` | `boolean` | `true` | Ativa a lupa de ampliação no hover. |
| `magnifierPosition` | `input` | `'right' \| 'left' \| 'top' \| 'bottom' \| 'inside'` | `'right'` | Posição do quadro ampliado no modo normal (`inside` amplia dentro da própria imagem). |
| `magnifierScale` | `input` | `number` | `2.5` | Fator de ampliação da lupa no hover. |
| `enableLightbox` | `input` | `boolean` | `true` | Abre o lightbox em tela cheia ao clicar na imagem principal. |
| `enableRotate` | `input` | `boolean` | `true` | Exibe botões de rotação ±90° e ativa o atalho `R`. |
| `imageSelected` | `output` | `RssImageItem` | — | Emitido quando a imagem ativa muda. |
| `lightboxOpened` | `output` | `RssImageItem` | — | Emitido quando o lightbox é aberto. |
| `lightboxClosed` | `output` | `void` | — | Emitido quando o lightbox é fechado. |

## Diretiva de Arraste (`[rssDraggable]` e `[rssDraggableHandle]`)

Inspirada no `cdkDrag` do Angular CDK, porém 100% independente (sem `@angular/cdk` ou `@angular/material`):

```html
<div class="drag-zone">
  <div
    rssDraggable
    #drag="rssDraggable"
    rssDraggableBoundary=".drag-zone"
    [rssDraggableLockAxis]="null"
    (dragEnded)="onDrop($event)"
  >
    <div rssDraggableHandle>Arraste pela barra</div>
    <p>Posição: ({{ drag.position().x }}, {{ drag.position().y }})</p>
  </div>
</div>
```

| Nome | Tipo | Assinatura | Padrão | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `rssDraggableDisabled` | `input` | `boolean` | `false` | Desativa o arraste e reseta a posição para `{ x: 0, y: 0 }`. |
| `rssDraggableBoundary` | `input` | `string \| HTMLElement \| null` | `null` | Limita o movimento a um ancestral via seletor CSS (`.closest()`) ou `HTMLElement`. |
| `rssDraggableLockAxis` | `input` | `'x' \| 'y' \| null` | `null` | Trava o arraste no eixo horizontal (`'x'`) ou vertical (`'y'`). |
| `rssDraggableAutoTransform` | `input` | `boolean` | `true` | Aplica `translate3d(x, y, 0)` automaticamente no host (use `false` para compor transformações customizadas). |
| `positionChange` | `output` | `RssPoint` | — | Emite `{ x, y }` a cada atualização de posição. |
| `dragStarted` / `dragMoved` / `dragEnded` | `output` | `RssDragEvent` | — | Eventos de ciclo de vida com `{ position, delta }`. |
| `setPosition(point)` / `reset()` | método | `void` | — | Move ou reseta a posição programaticamente (`exportAs: 'rssDraggable'`). |

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-image-viewer/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
