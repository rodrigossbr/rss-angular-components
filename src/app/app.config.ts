import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStateStoreConfig } from 'rss-state-store';

import { routes } from './app.routes';
import { PlaygroundI18nService } from './shared/services/playground-i18n/playground-i18n.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAppInitializer(() => {
      inject(PlaygroundI18nService);
    }),
    provideStateStoreConfig({
      storage: 'session',
      onError: (error, context) => {
        console.warn(`[Demo StateStore] Erro em "${context}":`, error);
      },
    }),
  ],
};
