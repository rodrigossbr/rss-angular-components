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
    expect(el.textContent).toContain('Você tem 3 novas notificações.');
    expect(el.textContent).toContain('Dicionários aninhados funcionam com notação de ponto automaticamente.');
    expect(el.textContent).toContain('Fallback active: this key only exists in en.i18n.ts!');
    expect(demoI18n.hasKey('runtime.banner')).toBe(false);

    // Toggle PT <-> EN using toggleLang()
    const toggleBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.toggles-row button')).find(
      (btn) => btn.textContent.includes('toggleLang'),
    );
    toggleBtn?.click();
    await demoI18n.ensureLoaded('en');
    fixture.detectChanges();
    expect(demoI18n.lang()).toBe('en');
    expect(el.textContent).toContain('Hello, Rodrigo!');

    // Toggle back to PT
    toggleBtn?.click();
    fixture.detectChanges();
    expect(demoI18n.lang()).toBe('pt');

    // Click count = 0 and count = 1 plural presets
    const zeroBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.plural-controls button')).find(
      (btn) => btn.textContent.trim() === 'count = 0',
    );
    zeroBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('demo.notifications.zero');
    expect(el.textContent).toContain('Você não tem novas notificações.');

    const oneBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.plural-controls button')).find(
      (btn) => btn.textContent.trim() === 'count = 1',
    );
    oneBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('demo.notifications.one');
    expect(el.textContent).toContain('Você tem 1 nova notificação.');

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
    expect(demoI18n.hasKey('runtime.banner')).toBe(true);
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
