import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RssI18nDictionary, RssI18nValues } from '../../models';
import { provideRssI18nTranslate } from '../../providers/provide-rss-i18n-translate';
import { RssI18nTranslateService } from '../../services/rss-i18n-translate/rss-i18n-translate.service';
import { RssI18nTranslatePipe } from './rss-i18n-translate.pipe';

class PtPipeDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      greeting: 'Olá, {{name}}!',
    };
  }
}

class EnPipeDictionary implements RssI18nDictionary {
  public getValues(): RssI18nValues {
    return {
      greeting: 'Hello, {{name}}!',
    };
  }
}

@Component({
  imports: [RssI18nTranslatePipe],
  template: `<span>{{ 'greeting' | i18nTranslate: { name: name() } }}</span>`,
})
class TestHostComponent {
  public readonly i18n = inject(RssI18nTranslateService);
  public readonly name = signal('Rodrigo');
}

describe('RssI18nTranslatePipe', () => {
  it('should translate reactively in templates when language or params change', async () => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        provideRssI18nTranslate({
          defaultLang: 'pt',
          supportedLangs: ['pt', 'en'],
          storage: 'memory',
          detectBrowserLang: false,
          urlParam: null,
          dictionaries: {
            pt: PtPipeDictionary,
            en: EnPipeDictionary,
          },
        }),
      ],
    });

    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.componentInstance.i18n.init();
    fixture.detectChanges();

    const span = (fixture.nativeElement as HTMLElement).querySelector('span');
    expect(span?.textContent).toBe('Olá, Rodrigo!');

    await fixture.componentInstance.i18n.setLang('en');
    fixture.detectChanges();
    expect(span?.textContent).toBe('Hello, Rodrigo!');

    fixture.componentInstance.name.set('Angular');
    fixture.detectChanges();
    expect(span?.textContent).toBe('Hello, Angular!');
  });
});
