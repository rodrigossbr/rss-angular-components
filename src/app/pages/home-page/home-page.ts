import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import rootPkg from '../../../../package.json';
import audioPkg from '../../../../projects/rss-audio/package.json';
import cameraPkg from '../../../../projects/rss-camera/package.json';
import creditCardPkg from '../../../../projects/rss-credit-card/package.json';
import dragDropPkg from '../../../../projects/rss-drag-drop/package.json';
import i18nTranslatePkg from '../../../../projects/rss-i18n-translate/package.json';
import imageViewerPkg from '../../../../projects/rss-image-viewer/package.json';
import mediaQueryPkg from '../../../../projects/rss-media-query/package.json';
import stateStorePkg from '../../../../projects/rss-state-store/package.json';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { PlaygroundThemeService } from '../../shared/services/playground-theme/playground-theme.service';
import { PageLink } from './models/page-link.model';

@Component({
  selector: 'app-home-page',
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly router = inject(Router);
  protected readonly themeService = inject(PlaygroundThemeService);
  protected readonly i18n = inject(PlaygroundI18nService);

  protected readonly appVersion = rootPkg.version;
  protected readonly currentYear = new Date().getFullYear();
  protected readonly mobileMenuOpen = signal(false);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isHomeRoute = computed(() => {
    const cleanUrl = this.currentUrl().split(/[?#]/)[0];
    return cleanUrl === '' || cleanUrl === '/';
  });

  protected readonly demos: readonly PageLink[] = [
    {
      path: '/state-store',
      title: 'State Store',
      packageName: '@rssbr/state-store',
      version: stateStorePkg.version,
      icon: 'img/state-store-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/state-store',
    },
    {
      path: '/audio',
      title: 'Audio',
      packageName: '@rssbr/audio',
      version: audioPkg.version,
      icon: 'img/audio-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/audio',
    },
    {
      path: '/image-viewer',
      title: 'Image Viewer',
      packageName: '@rssbr/image-viewer',
      version: imageViewerPkg.version,
      icon: 'img/image-viewer-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/image-viewer',
    },
    {
      path: '/camera',
      title: 'Camera',
      packageName: '@rssbr/camera',
      version: cameraPkg.version,
      icon: 'img/camera-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/camera',
    },
    {
      path: '/credit-card',
      title: 'Credit Card',
      packageName: '@rssbr/credit-card',
      version: creditCardPkg.version,
      icon: 'img/credit-card-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/credit-card',
    },
    {
      path: '/i18n-translate',
      title: 'i18n Translate',
      packageName: '@rssbr/i18n-translate',
      version: i18nTranslatePkg.version,
      icon: 'img/i18n-translate-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/i18n-translate',
    },
    {
      path: '/media-query',
      title: 'Media Query',
      packageName: '@rssbr/media-query',
      version: mediaQueryPkg.version,
      icon: 'img/media-query-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/media-query',
    },
    {
      path: '/drag-drop',
      title: 'Drag & Drop',
      packageName: '@rssbr/drag-drop',
      version: dragDropPkg.version,
      icon: 'img/drag-drop-icon.png',
      npmUrl: 'https://www.npmjs.com/package/@rssbr/drag-drop',
    },
  ];

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
