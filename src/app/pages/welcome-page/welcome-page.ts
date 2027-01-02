import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import audioPkg from '../../../../projects/rss-audio/package.json';
import cameraPkg from '../../../../projects/rss-camera/package.json';
import creditCardPkg from '../../../../projects/rss-credit-card/package.json';
import dragDropPkg from '../../../../projects/rss-drag-drop/package.json';
import i18nTranslatePkg from '../../../../projects/rss-i18n-translate/package.json';
import imageViewerPkg from '../../../../projects/rss-image-viewer/package.json';
import mediaQueryPkg from '../../../../projects/rss-media-query/package.json';
import stateStorePkg from '../../../../projects/rss-state-store/package.json';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

interface LibraryCard {
  readonly id: string;
  readonly title: string;
  readonly packageName: string;
  readonly version: string;
  readonly icon: string;
  readonly route: string;
  readonly npmUrl: string;
  readonly installCmd: string;
  readonly summary: string;
  readonly highlights: readonly string[];
}

@Component({
  selector: 'app-welcome-page',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './welcome-page.html',
  styleUrl: './welcome-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomePage {
  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly copiedId = signal<string | null>(null);

  protected readonly pillars = computed(() => this.i18n.t().welcome.pillars);

  protected readonly libraries = computed<readonly LibraryCard[]>(() => {
    const libs = this.i18n.t().welcome.libs;
    return [
      {
        id: 'state-store',
        title: 'State Store',
        packageName: '@rssbr/state-store',
        version: stateStorePkg.version,
        icon: 'img/state-store-icon.png',
        route: '/state-store',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/state-store',
        installCmd: 'npm install @rssbr/state-store',
        summary: libs.stateStore.summary,
        highlights: libs.stateStore.highlights,
      },
      {
        id: 'audio',
        title: 'Audio',
        packageName: '@rssbr/audio',
        version: audioPkg.version,
        icon: 'img/audio-icon.png',
        route: '/audio',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/audio',
        installCmd: 'npm install @rssbr/audio',
        summary: libs.audio.summary,
        highlights: libs.audio.highlights,
      },
      {
        id: 'image-viewer',
        title: 'Image Viewer',
        packageName: '@rssbr/image-viewer',
        version: imageViewerPkg.version,
        icon: 'img/image-viewer-icon.png',
        route: '/image-viewer',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/image-viewer',
        installCmd: 'npm install @rssbr/image-viewer',
        summary: libs.imageViewer.summary,
        highlights: libs.imageViewer.highlights,
      },
      {
        id: 'camera',
        title: 'Camera',
        packageName: '@rssbr/camera',
        version: cameraPkg.version,
        icon: 'img/camera-icon.png',
        route: '/camera',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/camera',
        installCmd: 'npm install @rssbr/camera',
        summary: libs.camera.summary,
        highlights: libs.camera.highlights,
      },
      {
        id: 'credit-card',
        title: 'Credit Card',
        packageName: '@rssbr/credit-card',
        version: creditCardPkg.version,
        icon: 'img/credit-card-icon.png',
        route: '/credit-card',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/credit-card',
        installCmd: 'npm install @rssbr/credit-card',
        summary: libs.creditCard.summary,
        highlights: libs.creditCard.highlights,
      },
      {
        id: 'i18n-translate',
        title: 'i18n Translate',
        packageName: '@rssbr/i18n-translate',
        version: i18nTranslatePkg.version,
        icon: 'img/i18n-translate-icon.png',
        route: '/i18n-translate',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/i18n-translate',
        installCmd: 'npm install @rssbr/i18n-translate',
        summary: libs.i18nTranslate.summary,
        highlights: libs.i18nTranslate.highlights,
      },
      {
        id: 'media-query',
        title: 'Media Query',
        packageName: '@rssbr/media-query',
        version: mediaQueryPkg.version,
        icon: 'img/media-query-icon.png',
        route: '/media-query',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/media-query',
        installCmd: 'npm install @rssbr/media-query',
        summary: libs.mediaQuery.summary,
        highlights: libs.mediaQuery.highlights,
      },
      {
        id: 'drag-drop',
        title: 'Drag & Drop',
        packageName: '@rssbr/drag-drop',
        version: dragDropPkg.version,
        icon: 'img/drag-drop-icon.png',
        route: '/drag-drop',
        npmUrl: 'https://www.npmjs.com/package/@rssbr/drag-drop',
        installCmd: 'npm install @rssbr/drag-drop',
        summary: libs.dragDrop.summary,
        highlights: libs.dragDrop.highlights,
      },
    ];
  });

  protected copyInstall(lib: LibraryCard): void {
    const clipboard =
      typeof navigator !== 'undefined' ? (navigator as Partial<Navigator>).clipboard : undefined;
    if (clipboard) {
      void clipboard.writeText(lib.installCmd).catch(() => undefined);
    }
    this.copiedId.set(lib.id);
    setTimeout(() => {
      if (this.copiedId() === lib.id) {
        this.copiedId.set(null);
      }
    }, 1800);
  }
}
