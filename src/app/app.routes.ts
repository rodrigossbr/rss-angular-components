import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home-page/home-page').then(c => c.HomePage),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./pages/welcome-page/welcome-page').then(c => c.WelcomePage)
      },
      {
        path: 'state-store',
        loadComponent: () => import('./pages/state-store-page/state-store-page').then(c => c.StateStorePage)
      },
      {
        path: 'audio',
        loadComponent: () => import('./pages/audio-page/audio-page').then(c => c.AudioPage)
      },
      {
        path: 'image-viewer',
        loadComponent: () =>
          import('./pages/image-viewer-page/image-viewer-page').then(c => c.ImageViewerPage)
      },
      {
        path: 'camera',
        loadComponent: () => import('./pages/camera-page/camera-page').then(c => c.CameraPage)
      },
      {
        path: 'credit-card',
        loadComponent: () =>
          import('./pages/credit-card-page/credit-card-page').then(c => c.CreditCardPage)
      },
      {
        path: 'i18n-translate',
        loadComponent: () =>
          import('./pages/i18n-translate-page/i18n-translate-page').then(c => c.I18nTranslatePage)
      },
      {
        path: 'media-query',
        loadComponent: () =>
          import('./pages/media-query-page/media-query-page').then(c => c.MediaQueryPage)
      },
      {
        path: 'drag-drop',
        loadComponent: () =>
          import('./pages/drag-drop-page/drag-drop-page').then(c => c.DragDropPage)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
