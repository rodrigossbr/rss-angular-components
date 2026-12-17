import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStateStoreConfig } from 'rss-state-store';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideStateStoreConfig({
      storage: 'session',
      onError: (error, context) => {
        console.warn(`[Demo StateStore] Erro em "${context}":`, error);
      },
    }),
  ],
};
