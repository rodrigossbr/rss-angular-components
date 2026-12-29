import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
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
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

type ImageViewerEvent =
  | { readonly kind: 'initial' }
  | { readonly kind: 'selected'; readonly label: string }
  | { readonly kind: 'lightboxOpened'; readonly label: string }
  | { readonly kind: 'lightboxClosed' };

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
  protected readonly i18n = inject(PlaygroundI18nService);

  protected readonly gallery: readonly RssImageItem[] = [
    {
      src: 'img/gallery/harley-dyna.jpg',
      title: 'Harley-Davidson Dyna',
      alt: 'Harley-Davidson Dyna',
    },
    {
      src: 'img/gallery/harley-softail-standard.jpg',
      title: 'Harley-Davidson Softail Standard',
      alt: 'Harley-Davidson Softail Standard',
    },
    {
      src: 'img/gallery/Honda-CB1300-Super-Bol-DOr.jpeg',
      title: 'Honda CB1300 Super Bol D’Or',
      alt: 'Honda CB1300 Super Bol D’Or',
    },
    {
      src: 'img/gallery/midnight-star.jpg',
      title: 'Yamaha Midnight Star',
      alt: 'Yamaha Midnight Star',
    },
    {
      src: 'img/gallery/triumphMY20-Rocket.png',
      title: 'Triumph Rocket 3',
      alt: 'Triumph Rocket 3',
    },
    {
      src: 'img/gallery/yamaha-super-tenere-1200.jpg',
      title: 'Yamaha XT1200Z Super Ténéré',
      alt: 'Yamaha XT1200Z Super Ténéré',
    },
    {
      src: 'img/gallery/honda-cb1300-super-four.jpg',
      title: 'Honda CB1300 Super Four',
      alt: 'Honda CB1300 Super Four',
    },
    {
      src: 'img/gallery/honda-cbx-750f-indy-1992.jpg',
      title: 'Honda CBX 750F Indy 1992',
      alt: 'Honda CBX 750F Indy 1992',
    },
    {
      src: 'img/gallery/yamaha-rd-350r.jpg',
      title: 'Yamaha RD 350R',
      alt: 'Yamaha RD 350R',
    },
    {
      src: 'img/gallery/yamaha-xtz-750-super-tenere.jpg',
      title: 'Yamaha XTZ 750 Super Ténéré',
      alt: 'Yamaha XTZ 750 Super Ténéré',
    },
    {
      src: 'img/gallery/yamaha-xt-600z-tenere.jpg',
      title: 'Yamaha XT 600Z Ténéré',
      alt: 'Yamaha XT 600Z Ténéré',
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
  private readonly eventState = signal<ImageViewerEvent>({ kind: 'initial' });
  protected readonly lastEvent = computed<string>(() => {
    const t = this.i18n.t().imageViewer;
    const evt = this.eventState();
    switch (evt.kind) {
      case 'selected':
        return `${t.evtSelected} ${evt.label}`;
      case 'lightboxOpened':
        return `${t.evtLightboxOpened} ${evt.label}`;
      case 'lightboxClosed':
        return t.evtLightboxClosed;
      default:
        return t.initialEvent;
    }
  });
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
    { src: '/assets/photo-1.jpg', title: 'Front View' },
    { src: '/assets/photo-2.jpg', title: 'Side View' },
  ];
}`;

  protected readonly draggableSnippet = `import { Component } from '@angular/core';
import { RssDraggableDirective, RssDraggableHandleDirective } from '@rssbr/image-viewer';

@Component({
  selector: 'app-floating-card',
  imports: [RssDraggableDirective, RssDraggableHandleDirective],
  template: \`
    <div class="drag-boundary">
      <!-- cdkDrag-style, 100% zero-dependency (no @angular/cdk)! -->
      <div
        class="card"
        rssDraggable
        rssDraggableBoundary=".drag-boundary"
        [rssDraggableLockAxis]="null"
      >
        <div class="card-grip" rssDraggableHandle>⠿ Drag by handle</div>
        <p>Smooth 60 FPS auto-transform (mouse & touch).</p>
      </div>
    </div>
  \`,
})
export class FloatingCardComponent {}`;

  protected onImageSelected(item: RssImageItem): void {
    this.eventState.set({ kind: 'selected', label: item.title ?? item.src });
  }

  protected onLightboxOpened(item: RssImageItem): void {
    this.eventState.set({ kind: 'lightboxOpened', label: item.title ?? item.src });
  }

  protected onLightboxClosed(): void {
    this.eventState.set({ kind: 'lightboxClosed' });
  }
}
