import { TestBed } from '@angular/core/testing';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';
import { CreditCardPage } from './credit-card-page';

describe('CreditCardPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CreditCardPage],
    }).compileComponents();
    TestBed.inject(PlaygroundI18nService).setLang('pt');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render @rssbr/credit-card playground, apply test presets, and submit valid card', () => {
    const fixture = TestBed.createComponent(CreditCardPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('@rssbr/credit-card');
    expect(el.querySelector('rss-credit-card-form')).toBeTruthy();

    // Verify every test card preset (Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners, JCB) is Luhn-valid
    const presetButtons = Array.from(
      el.querySelectorAll<HTMLButtonElement>('.presets-row button:not(.chip-danger)'),
    );
    expect(presetButtons.length).toBe(8);
    for (const btn of presetButtons) {
      btn.click();
      fixture.detectChanges();
      expect(el.textContent).toContain('Cartão Válido (Luhn OK)');
    }

    const visaBtn = presetButtons.find((btn) => btn.textContent.trim() === 'Visa');
    visaBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('4532 0151 1283 0366');

    const submitBtn = el.querySelector<HTMLButtonElement>('.rss-ccf-submit');
    submitBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('0366');

    const clearBtn = el.querySelector<HTMLButtonElement>('.chip-danger');
    clearBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('limpos');

    // Switch to Angular 21 Signal Forms mode, apply preset, and submit
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('.forms-mode-tabs button'));
    tabs[1]?.click();
    fixture.detectChanges();
    expect(el.querySelector('#cc-sf-email')).toBeTruthy();

    visaBtn?.click();
    fixture.detectChanges();
    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.textContent).toContain('Signal Forms');

    // Switch to Reactive Forms mode and submit
    tabs[2]?.click();
    fixture.detectChanges();
    expect(el.querySelector('#cc-rf-email')).toBeTruthy();

    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.textContent).toContain('Reactive Forms');
  });
});
