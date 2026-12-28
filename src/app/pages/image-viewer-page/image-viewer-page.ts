import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  RssImageItem,
  RssImageViewerComponent,
  RssImageViewerSize,
  RssThumbnailPosition,
} from 'rss-image-viewer';

@Component({
  selector: 'app-image-viewer-page',
  imports: [NgOptimizedImage, FormsModule, RssImageViewerComponent],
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
  protected readonly magnifierScale = signal<number>(2.5);
  protected readonly enableLightbox = signal<boolean>(true);
  protected readonly enableRotate = signal<boolean>(true);
  protected readonly lastEvent = signal<string>('Passe o mouse na imagem ou clique para expandir');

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

  protected readonly usageSnippet = `<rss-image-viewer
  [images]="gallery"
  [(selectedIndex)]="selectedIndex"
  [size]="size()"
  [thumbnailPosition]="thumbnailPosition()"
  [enableMagnifier]="enableMagnifier()"
  [magnifierScale]="magnifierScale()"
  [enableLightbox]="enableLightbox()"
  [enableRotate]="enableRotate()"
  (imageSelected)="onImageSelected($event)"
/>`;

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
