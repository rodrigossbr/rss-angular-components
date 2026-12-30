import { inject, Pipe, PipeTransform } from '@angular/core';
import { RssI18nKey, RssI18nParams } from '../../models';
import { RssI18nTranslateService } from '../../services/rss-i18n-translate/rss-i18n-translate.service';

@Pipe({
  name: 'i18nTranslate',
  pure: false,
})
export class RssI18nTranslatePipe implements PipeTransform {
  private readonly i18n = inject(RssI18nTranslateService);

  public transform(key: RssI18nKey, params?: RssI18nParams): string {
    return this.i18n.t(key, params);
  }
}
