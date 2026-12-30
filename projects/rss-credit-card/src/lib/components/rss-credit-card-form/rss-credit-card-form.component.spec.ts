import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, validate } from '@angular/forms/signals';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RSS_CREDIT_CARD_LABELS_PT,
  RssCreditCardValue,
} from '../../models/credit-card.models';
import { RssCreditCardUtils } from '../../utils/credit-card.utils';
import { RssCreditCardFormComponent } from './rss-credit-card-form.component';

@Component({
  imports: [ReactiveFormsModule, RssCreditCardFormComponent],
  template: `
    <rss-credit-card-form
      [formControl]="cardControl"
      layout="horizontal"
      [showSubmitButton]="true"
      [labels]="labels"
    />
  `,
})
class ReactiveHostComponent {
  public readonly cardControl = new FormControl<RssCreditCardValue | null>(EMPTY_CREDIT_CARD_VALUE);
  public readonly labels = RSS_CREDIT_CARD_LABELS_PT;
}

@Component({
  imports: [FormField, RssCreditCardFormComponent],
  template: `<rss-credit-card-form [formField]="checkoutForm.card" />`,
})
class SignalFormHostComponent {
  public readonly model = signal({ card: EMPTY_CREDIT_CARD_VALUE });
  public readonly checkoutForm = form(this.model, (f) => {
    validate(f.card, ({ value }) =>
      RssCreditCardUtils.validateCreditCard(value()).valid ? undefined : { kind: 'credit-card' },
    );
  });
}

describe('RssCreditCardFormComponent', () => {
  it('should mask inputs, auto-flip on CVV focus, validate fields, and emit events on submit', () => {
    TestBed.configureTestingModule({ imports: [RssCreditCardFormComponent] });
    const fixture = TestBed.createComponent(RssCreditCardFormComponent);
    const cmp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    const brandSpy = vi.fn();
    const submitSpy = vi.fn();
    cmp.brandChange.subscribe(brandSpy);
    cmp.cardSubmit.subscribe(submitSpy);

    fixture.componentRef.setInput('showSubmitButton', true);
    fixture.detectChanges();

    const numberInput = el.querySelector<HTMLInputElement>('[data-field="number"]');
    const holderInput = el.querySelector<HTMLInputElement>('[data-field="holder"]');
    const expiryInput = el.querySelector<HTMLInputElement>('[data-field="expiry"]');
    const cvvInput = el.querySelector<HTMLInputElement>('[data-field="cvv"]');
    const submitBtn = el.querySelector<HTMLButtonElement>('.rss-ccf-submit');

    // Submit empty triggers required validation errors
    submitBtn?.click();
    fixture.detectChanges();
    expect(submitSpy).not.toHaveBeenCalled();
    expect(el.querySelectorAll('.rss-ccf-error').length).toBe(4);

    // Trigger incomplete / too-short / expired / invalid Luhn error paths
    if (numberInput && holderInput && expiryInput && cvvInput) {
      numberInput.value = '4532';
      numberInput.dispatchEvent(new Event('input'));
      holderInput.value = 'Al';
      holderInput.dispatchEvent(new Event('input'));
      expiryInput.value = '0120';
      expiryInput.dispatchEvent(new Event('input'));
      cvvInput.value = '12';
      cvvInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(el.textContent).toContain('incomplete');
      expect(el.textContent).toContain('full name');
      expect(el.textContent).toContain('expired');

      // Invalid Luhn & invalid expiry
      numberInput.value = '4532015112830367';
      numberInput.dispatchEvent(new Event('input'));
      expiryInput.value = '1';
      expiryInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(el.textContent).toContain('Luhn');
      expect(el.textContent).toContain('Invalid expiry');

      // Focus CVV flips card; blur unflips card
      cvvInput.dispatchEvent(new Event('focus'));
      fixture.detectChanges();
      expect(cmp.flipped()).toBe(true);
      expect(cmp.activeField()).toBe('cvv');

      cvvInput.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(cmp.flipped()).toBe(false);
      expect(cmp.activeField()).toBeNull();

      // Pasting an Elo card with dashes/spaces formats cleanly without truncating
      numberInput.value = '6362 - 9700 - 0000 - 0003';
      numberInput.setSelectionRange(10, 10);
      numberInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(cmp.value().number).toBe('6362 9700 0000 0003');
      expect(cmp.value().brand).toBe('elo');

      // Fill valid Amex (15 digits + 4-digit CVV)
      numberInput.dispatchEvent(new Event('focus'));
      numberInput.value = '378282246310005';
      numberInput.setSelectionRange(0, 0);
      numberInput.dispatchEvent(new Event('input'));
      numberInput.dispatchEvent(new Event('blur'));

      holderInput.value = 'Rodrigo Santos 123';
      holderInput.dispatchEvent(new Event('input'));
      expiryInput.value = '1230';
      expiryInput.dispatchEvent(new Event('input'));
      cvvInput.value = '1234';
      cvvInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(cmp.value().number).toBe('3782 822463 10005');
      expect(cmp.value().holderName).toBe('Rodrigo Santos ');
      expect(cmp.value().brand).toBe('amex');
      expect(brandSpy).toHaveBeenCalledWith('amex');

      submitBtn?.click();
      fixture.detectChanges();
      expect(submitSpy).toHaveBeenCalledTimes(1);
    }

    // Hide validation suppresses error messages, reset clears state
    fixture.componentRef.setInput('showValidation', false);
    cmp.reset();
    fixture.detectChanges();
    expect(cmp.value().number).toBe('');
    expect(el.querySelectorAll('.rss-ccf-error').length).toBe(0);
  });

  it('should integrate with Angular Reactive Forms (ControlValueAccessor + Validator + disabled)', () => {
    TestBed.configureTestingModule({ imports: [ReactiveHostComponent] });
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    const host = fixture.componentInstance;
    fixture.detectChanges();

    expect(host.cardControl.invalid).toBe(true);
    expect(host.cardControl.errors?.['rssCreditCard']).toBeTruthy();

    host.cardControl.setValue({
      number: '4532015112830366',
      holderName: 'Rodrigo S Santos',
      expiry: '1230',
      cvv: '321',
      brand: 'visa',
    });
    fixture.detectChanges();
    expect(host.cardControl.valid).toBe(true);

    host.cardControl.disable();
    fixture.detectChanges();
    const inputEl = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '[data-field="number"]',
    );
    expect(inputEl?.disabled).toBe(true);

    host.cardControl.setValue(null);
    fixture.detectChanges();
    expect(inputEl?.value).toBe('');
  });

  it('should integrate natively with Angular 21 Signal Forms ([formField])', () => {
    TestBed.configureTestingModule({ imports: [SignalFormHostComponent] });
    const fixture = TestBed.createComponent(SignalFormHostComponent);
    const host = fixture.componentInstance;
    fixture.detectChanges();

    expect(host.checkoutForm().valid()).toBe(false);

    host.checkoutForm.card().value.set({
      number: '4532 0151 1283 0366',
      holderName: 'Rodrigo S Santos',
      expiry: '12/30',
      cvv: '412',
      brand: 'visa',
    });
    fixture.detectChanges();

    expect(host.checkoutForm().valid()).toBe(true);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector<HTMLInputElement>('[data-field="number"]')?.value).toBe(
      '4532 0151 1283 0366',
    );
  });
});
