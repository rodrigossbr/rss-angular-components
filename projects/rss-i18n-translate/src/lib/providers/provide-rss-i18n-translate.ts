import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import {
  RSS_I18N_TRANSLATE_CONFIG,
  RssI18nTranslateConfig,
} from '../models';

export function provideRssI18nTranslate(
  config: Partial<RssI18nTranslateConfig>,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: RSS_I18N_TRANSLATE_CONFIG,
      useValue: config,
    },
  ]);
}
