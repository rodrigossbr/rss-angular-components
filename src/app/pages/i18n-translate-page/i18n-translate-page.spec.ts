import { TestBed } from '@angular/core/testing';
import { RssI18nTranslateService } from 'rss-i18n-translate';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { I18nTranslatePage } from './i18n-translate-page';

describe('I18nTranslatePage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [I18nTranslatePage],
    }).compileComponents();
    TestBed.inject(PlaygroundI18nService).setLang('pt');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should load per-language TypeScript dictionary classes, lazy-load ES, and register runtime dictionaries', async () => {
    const fixture = TestBed.createComponent(I18nTranslatePage);
    const demoI18n = fixture.debugElement.injector.get(RssI18nTranslateService);
    await demoI18n.init();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('@rssbr/i18n-translate');
    expect(el.textContent).toContain('Olá, Rodrigo!');
    expect(el.textContent).toContain('Fallback active: this key only exists in en.i18n.ts!');

    // Click ES button to lazy-load locales/es.i18n.ts
    const esBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.toggles-row button')).find(
      (btn) => btn.textContent.includes('ES'),
    );
    esBtn?.click();
    await demoI18n.ensureLoaded('es');
    fixture.detectChanges();
    expect(el.textContent).toContain('¡Hola, Rodrigo!');

    // Register runtime dictionary classes
    el.querySelector<HTMLButtonElement>('.btn-primary')?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('¡Diccionario registrado dinámicamente');

    // Run integrity check button
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const integrityBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((btn) =>
      btn.textContent.includes('validateIntegrity'),
    );
    integrityBtn?.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.textContent).toContain('fallback.onlyEn');
    warnSpy.mockRestore();
  });
});
