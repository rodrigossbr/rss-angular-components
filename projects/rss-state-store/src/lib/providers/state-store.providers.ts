import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';
import { StateStoreGlobalConfig } from '../models/state-store-global-config.model';

/**
 * Injection token used to provide global defaults for all `StateStoreService` instances.
 */
export const RSS_STATE_STORE_CONFIG = new InjectionToken<StateStoreGlobalConfig>(
  'RSS_STATE_STORE_CONFIG',
);

/**
 * Registers global default options for `@rssbr/state-store` in `ApplicationConfig.providers`.
 *
 * @example
 * ```ts
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideStateStoreConfig({
 *       storage: 'local',
 *       syncTabs: true,
 *       onError: (err, ctx) => telemetry.capture(err, { ctx }),
 *     }),
 *   ],
 * };
 * ```
 */
export function provideStateStoreConfig(config: StateStoreGlobalConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: RSS_STATE_STORE_CONFIG, useValue: config }]);
}
