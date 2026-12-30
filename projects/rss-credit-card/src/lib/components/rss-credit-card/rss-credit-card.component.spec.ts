import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RSS_CREDIT_CARD_LABELS_PT, RssCardBrand } from '../../models/credit-card.models';
import { RssCreditCardComponent } from './rss-credit-card.component';

describe('RssCreditCardComponent', () => {
  it('should render all brand themes, format display values, highlight active fields, and flip on interaction', () => {
    TestBed.configureTestingModule({ imports: [RssCreditCardComponent] });
    const fixture = TestBed.createComponent(RssCreditCardComponent);
    const cmp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();
    expect(el.textContent).toContain('•••• •••• •••• ••••');
    expect(el.textContent).toContain('FULL NAME');
    expect(el.textContent).toContain('MM/YY');

    // Cycle through all supported brands
    const brands: readonly RssCardBrand[] = [
      'visa',
      'mastercard',
      'amex',
      'elo',
      'hipercard',
      'discover',
      'diners',
      'jcb',
      'unknown',
    ];
    for (const brand of brands) {
      fixture.componentRef.setInput('brand', brand);
      fixture.detectChanges();
      expect(el.querySelector('.rss-cc-front')?.getAttribute('data-brand')).toBe(brand);
    }

    // Auto-detect from number + activeField + custom labels + maskCvv + customGradient
    fixture.componentRef.setInput('brand', null);
    fixture.componentRef.setInput('number', '378282246310005');
    fixture.componentRef.setInput('holderName', 'Rodrigo Santos');
    fixture.componentRef.setInput('expiry', '0930');
    fixture.componentRef.setInput('cvv', '7890');
    fixture.componentRef.setInput('activeField', 'number');
    fixture.componentRef.setInput('labels', RSS_CREDIT_CARD_LABELS_PT);
    fixture.componentRef.setInput('customGradient', 'linear-gradient(135deg, #000, #333)');
    fixture.detectChanges();

    expect(el.querySelector('.rss-cc-front')?.getAttribute('data-brand')).toBe('amex');
    expect(el.textContent).toContain('3782 822463 10005');
    expect(el.textContent).toContain('Rodrigo Santos');
    expect(el.textContent).toContain('09/30');
    expect(el.textContent).toContain('7890');
    expect(el.querySelector('.rss-cc-number.rss-cc-field-active')).toBeTruthy();

    fixture.componentRef.setInput('maskCvv', true);
    fixture.detectChanges();
    expect(el.querySelector('.rss-cc-cvv-value')?.textContent).toBe('••••');

    // Click and keyboard flip
    const scene = el.querySelector<HTMLDivElement>('.rss-cc-scene');
    scene?.click();
    fixture.detectChanges();
    expect(cmp.flipped()).toBe(true);
    expect(el.querySelector('.rss-cc-card.rss-cc-flipped')).toBeTruthy();

    scene?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    fixture.detectChanges();
    expect(cmp.flipped()).toBe(false);

    // Disable flipOnClick ignores clicks and space
    fixture.componentRef.setInput('flipOnClick', false);
    fixture.detectChanges();
    scene?.click();
    scene?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    expect(cmp.flipped()).toBe(false);
  });
});
