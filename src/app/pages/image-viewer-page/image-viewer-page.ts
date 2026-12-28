import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  RssDragAxis,
  RssDraggableDirective,
  RssDraggableHandleDirective,
  RssImageItem,
  RssImageViewerComponent,
  RssImageViewerSize,
  RssMagnifierPosition,
  RssPoint,
  RssThumbnailPosition,
} from 'rss-image-viewer';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';

@Component({
  selector: 'app-image-viewer-page',
  imports: [
    NgOptimizedImage,
    FormsModule,
    RssImageViewerComponent,
    RssDraggableDirective,
    RssDraggableHandleDirective,
    CodeSnippet,
    JsonSection,
  ],
  templateUrl: './image-viewer-page.html',
  styleUrl: './image-viewer-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageViewerPage {
  protected readonly gallery: readonly RssImageItem[] = [
    {
      src: 'img/gallery/harley-dyna.jpg',
      title: 'Harley-Davidson Dyna',
      alt: 'Motocicleta Harley-Davidson Dyna',
    },
    {
      src: 'img/gallery/harley-softail-standard.jpg',
      title: 'Harley-Davidson Softail Standard',
      alt: 'Motocicleta Harley-Davidson Softail Standard',
    },
    {
      src: 'img/gallery/Honda-CB1300-Super-Bol-DOr.jpeg',
      title: 'Honda CB1300 Super Bol D’Or',
      alt: 'Motocicleta Honda CB1300 Super Bol D’Or',
    },
    {
      src: 'img/gallery/midnight-star.jpg',
      title: 'Yamaha Midnight Star',
      alt: 'Motocicleta Yamaha Midnight Star',
    },
    {
      src: 'img/gallery/triumphMY20-Rocket.png',
      title: 'Triumph Rocket 3',
      alt: 'Motocicleta Triumph Rocket 3',
    },
  ];

  protected readonly selectedIndex = signal<number>(0);
  protected readonly size = signal<RssImageViewerSize>('medium');
  protected readonly thumbnailPosition = signal<RssThumbnailPosition>('left');
  protected readonly enableMagnifier = signal<boolean>(true);
  protected readonly magnifierPosition = signal<RssMagnifierPosition>('right');
  protected readonly magnifierScale = signal<number>(2.5);
  protected readonly enableLightbox = signal<boolean>(true);
  protected readonly enableRotate = signal<boolean>(true);
  protected readonly lastEvent = signal<string>('Passe o mouse na imagem ou clique para expandir');
  protected readonly dragAxis = signal<RssDragAxis | null>(null);
  protected readonly dragConstrained = signal<boolean>(true);
  protected readonly dragPosition = signal<RssPoint>({ x: 0, y: 0 });

  protected readonly viewerStateSnapshot = computed(() => ({
    selectedIndex: this.selectedIndex(),
    activeImage: this.gallery[this.selectedIndex()]?.title ?? null,
    size: this.size(),
    thumbnailPosition: this.thumbnailPosition(),
    enableMagnifier: this.enableMagnifier(),
    magnifierPosition: this.magnifierPosition(),
    magnifierScale: this.magnifierScale(),
    enableLightbox: this.enableLightbox(),
    enableRotate: this.enableRotate(),
  }));

  protected readonly sizes: readonly RssImageViewerSize[] = [
    'small',
    'medium',
    'large',
    'responsive',
  ];

  protected readonly positions: readonly RssThumbnailPosition[] = [
    'left',
    'right',
    'bottom',
    'top',
    'none',
  ];

  protected readonly magnifierPositions: readonly RssMagnifierPosition[] = [
    'right',
    'left',
    'top',
    'bottom',
    'inside',
  ];

  protected readonly usageSnippet = `import { Component, signal } from '@angular/core';
import { RssImageItem, RssImageViewerComponent } from '@rssbr/image-viewer';

@Component({
  selector: 'app-product-gallery',
  imports: [RssImageViewerComponent],
  template: \`
    <rss-image-viewer
      [images]="gallery"
      [(selectedIndex)]="selectedIndex"
      size="medium"
      thumbnailPosition="left"
      magnifierPosition="right"
      [enableMagnifier]="true"
      [magnifierScale]="2.5"
      [enableLightbox]="true"
      [enableRotate]="true"
      (imageSelected)="onImageSelected($event)"
    />
  \`,
})
export class ProductGalleryComponent {
  protected readonly selectedIndex = signal(0);
  protected readonly gallery: readonly RssImageItem[] = [
    { src: '/assets/foto-1.jpg', title: 'Vista Frontal' },
    { src: '/assets/foto-2.jpg', title: 'Vista Lateral' },
  ];
}`;

  protected readonly draggableSnippet = `import { Component } from '@angular/core';
import { RssDraggableDirective, RssDraggableHandleDirective } from '@rssbr/image-viewer';

@Component({
  selector: 'app-floating-card',
  imports: [RssDraggableDirective, RssDraggableHandleDirective],
  template: \`
    <div class="drag-boundary">
      <!-- Estilo cdkDrag, mas 100% zero-dependency (sem @angular/cdk)! -->
      <div
        class="card"
        rssDraggable
        rssDraggableBoundary=".drag-boundary"
        [rssDraggableLockAxis]="null"
      >
        <div class="card-grip" rssDraggableHandle>⠿ Arraste pela barra</div>
        <p>Conteúdo livre com auto-transform 60 FPS (mouse e touch).</p>
      </div>
    </div>
  \`,
})
export class FloatingCardComponent {}`;

  protected onImageSelected(item: RssImageItem): void {
    this.lastEvent.set(`Imagem selecionada: ${item.title ?? item.src}`);
  }

  protected onLightboxOpened(item: RssImageItem): void {
    this.lastEvent.set(`Lightbox aberto: ${item.title ?? item.src}`);
  }

  protected onLightboxClosed(): void {
    this.lastEvent.set('Lightbox fechado');
  }
}
