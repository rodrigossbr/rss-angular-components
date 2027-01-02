import {
  ENVIRONMENT_INITIALIZER,
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  Provider,
} from '@angular/core';
import { RSS_MEDIA_QUERY_CONFIG, RssMediaQueryConfig } from '../models';
import { RssMediaQueryService } from '../services/rss-media-query/rss-media-query.service';

/**
 * Configures `@rssbr/media-query` globally via Angular dependency injection.
 */
export function provideRssMediaQuery(
  config?: Partial<RssMediaQueryConfig>,
): EnvironmentProviders {
  const providers: Provider[] = [
    {
      provide: RSS_MEDIA_QUERY_CONFIG,
      useValue: config ?? {},
    },
  ];

  if (config?.autoStartBodyMonitoring) {
    providers.push({
      // Keep ENVIRONMENT_INITIALIZER for Angular 17–18 compatibility (provideEnvironmentInitializer requires v19+)
      // eslint-disable-next-line @typescript-eslint/no-deprecated
      provide: ENVIRONMENT_INITIALIZER,
      multi: true,
      useValue: () => {
        inject(RssMediaQueryService);
      },
    });
  }

  return makeEnvironmentProviders(providers);
}
