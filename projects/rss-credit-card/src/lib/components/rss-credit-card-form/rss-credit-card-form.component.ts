import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RSS_CREDIT_CARD_LABELS_EN,
  RssCardBrand,
  RssCardBrandTheme,
  RssCardField,
  RssCreditCardLabels,
  RssCreditCardLayout,
  RssCreditCardValidation,
  RssCreditCardValue,
} from '../../models/credit-card.models';
import {
  detectCardBrand,
  formatCardCvv,
  formatCardExpiry,
  formatCardNumber,
  getCardBrandTheme,
  validateCreditCard,
} from '../../utils/credit-card.utils';
import { RssCreditCardComponent } from '../rss-credit-card/rss-credit-card.component';

type TouchedFields = Readonly<Record<'number' | 'holder' | 'expiry' | 'cvv', boolean>>;

const INITIAL_TOUCHED: TouchedFields = {
  number: false,
  holder: false,
  expiry: false,
  cvv: false,
};

@Component({
  selector: 'rss-credit-card-form',
  imports: [RssCreditCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RssCreditCardFormComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => RssCreditCardFormComponent),
      multi: true,
    },
  ],
  template: `
    <div
      class="rss-ccf-wrapper"
      [class.rss-ccf-horizontal]="layout() === 'horizontal'"
      [class.rss-ccf-disabled]="isDisabled()"
    >
      @if (showCard()) {
        <div class="rss-ccf-preview">
          <rss-credit-card
            [number]="value().number"
            [holderName]="value().holderName"
            [expiry]="value().expiry"
            [cvv]="value().cvv"
            [brand]="brand()"
            [(flipped)]="flipped"
            [activeField]="activeField()"
            [maskCvv]="maskCvv()"
            [labels]="resolvedLabels()"
            [customGradient]="customGradient()"
          />
        </div>
      }

      <div class="rss-ccf-form" role="group">
        <div class="rss-ccf-field">
          <div class="rss-ccf-label-row">
            <label for="rss-cc-number">{{ resolvedLabels().numberLabel }}</label>
            @if (brand() !== 'unknown') {
              <span class="rss-ccf-brand-pill" [style.border-color]="brandTheme().accent">
                {{ brandTheme().label }}
              </span>
            }
          </div>
          <input
            id="rss-cc-number"
            type="text"
            inputmode="numeric"
            autocomplete="cc-number"
            [disabled]="isDisabled()"
            [value]="value().number"
            [placeholder]="resolvedLabels().numberPlaceholder"
            [attr.maxlength]="maxFormattedNumberLength()"
            [class.rss-ccf-invalid]="numberErrorMessage() !== null"
            (input)="onNumberInput($event)"
            (focus)="onFieldFocus('number')"
            (blur)="onFieldBlur('number')"
          />
          @if (numberErrorMessage(); as msg) {
            <span class="rss-ccf-error" role="alert">{{ msg }}</span>
          }
        </div>

        <div class="rss-ccf-field">
          <label for="rss-cc-holder">{{ resolvedLabels().holderLabel }}</label>
          <input
            id="rss-cc-holder"
            type="text"
            autocomplete="cc-name"
            [disabled]="isDisabled()"
            [value]="value().holderName"
            [placeholder]="resolvedLabels().holderPlaceholder"
            maxlength="40"
            [class.rss-ccf-invalid]="holderErrorMessage() !== null"
            (input)="onHolderInput($event)"
            (focus)="onFieldFocus('holder')"
            (blur)="onFieldBlur('holder')"
          />
          @if (holderErrorMessage(); as msg) {
            <span class="rss-ccf-error" role="alert">{{ msg }}</span>
          }
        </div>

        <div class="rss-ccf-row">
          <div class="rss-ccf-field">
            <label for="rss-cc-expiry">{{ resolvedLabels().expiryLabel }}</label>
            <input
              id="rss-cc-expiry"
              type="text"
              inputmode="numeric"
              autocomplete="cc-exp"
              [disabled]="isDisabled()"
              [value]="value().expiry"
              [placeholder]="resolvedLabels().expiryPlaceholder"
              maxlength="5"
              [class.rss-ccf-invalid]="expiryErrorMessage() !== null"
              (input)="onExpiryInput($event)"
              (focus)="onFieldFocus('expiry')"
              (blur)="onFieldBlur('expiry')"
            />
            @if (expiryErrorMessage(); as msg) {
              <span class="rss-ccf-error" role="alert">{{ msg }}</span>
            }
          </div>

          <div class="rss-ccf-field">
            <label for="rss-cc-cvv">{{ resolvedLabels().cvvLabel }}</label>
            <input
              id="rss-cc-cvv"
              [type]="maskCvv() ? 'password' : 'text'"
              inputmode="numeric"
              autocomplete="cc-csc"
              [disabled]="isDisabled()"
              [value]="value().cvv"
              [placeholder]="cvvPlaceholder()"
              [attr.maxlength]="brandTheme().cvvLength"
              [class.rss-ccf-invalid]="cvvErrorMessage() !== null"
              (input)="onCvvInput($event)"
              (focus)="onFieldFocus('cvv')"
              (blur)="onFieldBlur('cvv')"
            />
            @if (cvvErrorMessage(); as msg) {
              <span class="rss-ccf-error" role="alert">{{ msg }}</span>
            }
          </div>
        </div>

        @if (showSubmitButton()) {
          <button
            type="button"
            class="rss-ccf-submit"
            [disabled]="isDisabled()"
            (click)="submit()"
          >
            {{ resolvedLabels().submitLabel }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .rss-ccf-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 22px;
        width: 100%;
      }

      .rss-ccf-wrapper.rss-ccf-horizontal {
        flex-direction: row;
        align-items: flex-start;
        justify-content: center;
        gap: 28px;
      }

      .rss-ccf-preview {
        width: 100%;
        max-width: var(--rss-cc-max-width, 380px);
        flex-shrink: 0;
        display: flex;
        justify-content: center;
      }

      .rss-ccf-form {
        width: 100%;
        max-width: 440px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .rss-ccf-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
      }

      .rss-ccf-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }

      .rss-ccf-label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .rss-ccf-field label {
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--rss-cc-label, #cbd5e1);
      }

      .rss-ccf-brand-pill {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid var(--rss-cc-accent, #38bdf8);
        color: var(--rss-cc-text, #f8fafc);
        background: var(--rss-cc-surface, rgba(15, 23, 42, 0.7));
      }

      .rss-ccf-field input {
        width: 100%;
        height: 42px;
        padding: 0 12px;
        border-radius: 10px;
        border: 1.5px solid var(--rss-cc-border, rgba(148, 163, 184, 0.3));
        background: var(--rss-cc-input-bg, rgba(15, 23, 42, 0.72));
        color: var(--rss-cc-text, #f8fafc);
        font-size: 0.94rem;
        font-family: inherit;
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }

      .rss-ccf-field input:focus {
        border-color: var(--rss-cc-accent, #0ea5e9);
        box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.22);
      }

      .rss-ccf-field input.rss-ccf-invalid {
        border-color: var(--rss-cc-error, #f87171);
      }

      .rss-ccf-field input:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .rss-ccf-error {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--rss-cc-error, #f87171);
      }

      .rss-ccf-submit {
        margin-top: 4px;
        height: 44px;
        border: none;
        border-radius: 10px;
        background: var(--rss-cc-submit-bg, linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 52%, #10b981 100%));
        color: #ffffff;
        font-size: 0.92rem;
        font-weight: 700;
        cursor: pointer;
        transition: opacity 0.16s ease, transform 0.14s ease;
      }

      .rss-ccf-submit:hover:not(:disabled) {
        opacity: 0.94;
        transform: translateY(-1px);
      }

      .rss-ccf-submit:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      @media (max-width: 820px) {
        .rss-ccf-wrapper.rss-ccf-horizontal {
          flex-direction: column;
          align-items: center;
        }
      }
    `,
  ],
})
export class RssCreditCardFormComponent implements ControlValueAccessor, Validator {
  public readonly value = model<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE);
  public readonly touched = model<boolean>(false);
  public readonly layout = input<RssCreditCardLayout>('vertical');
  public readonly showCard = input<boolean>(true);
  public readonly showValidation = input<boolean>(true);
  public readonly showSubmitButton = input<boolean>(false);
  public readonly maskCvv = input<boolean>(false);
  public readonly disabled = input<boolean>(false);
  public readonly labels = input<Partial<RssCreditCardLabels>>({});
  public readonly customGradient = input<string | null>(null);

  public readonly validityChange = output<RssCreditCardValidation>();
  public readonly brandChange = output<RssCardBrand>();
  public readonly cardSubmit = output<RssCreditCardValue>();

  public readonly flipped = signal<boolean>(false);
  public readonly activeField = signal<RssCardField>(null);
  public readonly submitted = signal<boolean>(false);

  protected readonly touchedFields = signal<TouchedFields>(INITIAL_TOUCHED);
  protected readonly formDisabled = signal<boolean>(false);

  protected readonly isDisabled = computed<boolean>(() => this.disabled() || this.formDisabled());

  protected readonly brand = computed<RssCardBrand>(() => detectCardBrand(this.value().number));

  protected readonly brandTheme = computed<RssCardBrandTheme>(() =>
    getCardBrandTheme(this.brand()),
  );

  protected readonly resolvedLabels = computed<RssCreditCardLabels>(() => ({
    ...RSS_CREDIT_CARD_LABELS_EN,
    ...this.labels(),
  }));

  protected readonly validation = computed<RssCreditCardValidation>(() =>
    validateCreditCard(this.value()),
  );

  protected readonly maxFormattedNumberLength = computed<number>(() => {
    const theme = this.brandTheme();
    return theme.maxLength + (theme.groups.length - 1);
  });

  protected readonly cvvPlaceholder = computed<string>(() =>
    this.brandTheme().cvvLength === 4 ? '1234' : this.resolvedLabels().cvvPlaceholder,
  );

  protected readonly numberErrorMessage = computed<string | null>(() => {
    if (!this.shouldShowError('number')) {
      return null;
    }
    const err = this.validation().errors.number;
    const l = this.resolvedLabels();
    if (err === 'required') {
      return l.errorNumberRequired;
    }
    if (err === 'incomplete') {
      return l.errorNumberIncomplete;
    }
    if (err === 'invalid') {
      return l.errorNumberInvalid;
    }
    return null;
  });

  protected readonly holderErrorMessage = computed<string | null>(() => {
    if (!this.shouldShowError('holder')) {
      return null;
    }
    const err = this.validation().errors.holderName;
    const l = this.resolvedLabels();
    if (err === 'required') {
      return l.errorHolderRequired;
    }
    if (err === 'too-short') {
      return l.errorHolderShort;
    }
    return null;
  });

  protected readonly expiryErrorMessage = computed<string | null>(() => {
    if (!this.shouldShowError('expiry')) {
      return null;
    }
    const err = this.validation().errors.expiry;
    const l = this.resolvedLabels();
    if (err === 'required') {
      return l.errorExpiryRequired;
    }
    if (err === 'invalid') {
      return l.errorExpiryInvalid;
    }
    if (err === 'expired') {
      return l.errorExpiryExpired;
    }
    return null;
  });

  protected readonly cvvErrorMessage = computed<string | null>(() => {
    if (!this.shouldShowError('cvv')) {
      return null;
    }
    const err = this.validation().errors.cvv;
    const l = this.resolvedLabels();
    if (err === 'required') {
      return l.errorCvvRequired;
    }
    if (err === 'incomplete') {
      return l.errorCvvIncomplete;
    }
    return null;
  });

  private lastEmittedBrand: RssCardBrand = 'unknown';
  private onChangeCallback: ((value: RssCreditCardValue) => void) | null = null;
  private onTouchedCallback: (() => void) | null = null;
  private onValidatorChangeCallback: (() => void) | null = null;

  public constructor() {
    effect(() => {
      const currentValidation = this.validation();
      const currentBrand = currentValidation.brand;
      untracked(() => {
        this.validityChange.emit(currentValidation);
        if (currentBrand !== this.lastEmittedBrand) {
          this.lastEmittedBrand = currentBrand;
          this.brandChange.emit(currentBrand);
        }
      });
    });
  }

  public writeValue(incoming: RssCreditCardValue | null | undefined): void {
    const normalized = this.normalizeIncoming(incoming ?? EMPTY_CREDIT_CARD_VALUE);
    this.value.set(normalized);
  }

  public registerOnChange(fn: (value: RssCreditCardValue) => void): void {
    this.onChangeCallback = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouchedCallback = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  public validate(): ValidationErrors | null {
    const result = validateCreditCard(this.value());
    return result.valid ? null : { rssCreditCard: result.errors };
  }

  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChangeCallback = fn;
  }

  public reset(): void {
    this.touchedFields.set(INITIAL_TOUCHED);
    this.touched.set(false);
    this.submitted.set(false);
    this.flipped.set(false);
    this.activeField.set(null);
    this.commitValue(EMPTY_CREDIT_CARD_VALUE);
  }

  public markAllTouched(): void {
    this.touchedFields.set({ number: true, holder: true, expiry: true, cvv: true });
    this.touched.set(true);
    this.onTouchedCallback?.();
  }

  public submit(): void {
    this.submitted.set(true);
    this.markAllTouched();
    if (this.validation().valid) {
      this.cardSubmit.emit(this.value());
    }
  }

  protected onNumberInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const brand = detectCardBrand(inputEl.value);
    const formatted = formatCardNumber(inputEl.value, brand);
    inputEl.value = formatted;

    const current = this.value();
    const trimmedCvv = formatCardCvv(current.cvv, brand);
    this.commitValue({
      ...current,
      number: formatted,
      cvv: trimmedCvv,
      brand,
    });
  }

  protected onHolderInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const clean = inputEl.value.replace(/[^a-zA-ZÀ-ÿ\s'.-]/g, '');
    inputEl.value = clean;
    this.commitValue({ ...this.value(), holderName: clean });
  }

  protected onExpiryInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const formatted = formatCardExpiry(inputEl.value);
    inputEl.value = formatted;
    this.commitValue({ ...this.value(), expiry: formatted });
  }

  protected onCvvInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const formatted = formatCardCvv(inputEl.value, this.brand());
    inputEl.value = formatted;
    this.commitValue({ ...this.value(), cvv: formatted });
  }

  protected onFieldFocus(field: Exclude<RssCardField, null>): void {
    this.activeField.set(field);
    this.flipped.set(field === 'cvv');
  }

  protected onFieldBlur(field: Exclude<RssCardField, null>): void {
    this.touchedFields.update((prev) => ({ ...prev, [field]: true }));
    this.touched.set(true);
    if (this.activeField() === field) {
      this.activeField.set(null);
    }
    if (field === 'cvv') {
      this.flipped.set(false);
    }
    this.onTouchedCallback?.();
  }

  private shouldShowError(field: Exclude<RssCardField, null>): boolean {
    if (!this.showValidation()) {
      return false;
    }
    const localTouched = this.touchedFields();
    if (this.submitted() || localTouched[field]) {
      return true;
    }
    const hasAnyLocalTouch =
      localTouched.number || localTouched.holder || localTouched.expiry || localTouched.cvv;
    return this.touched() && !hasAnyLocalTouch;
  }

  private commitValue(next: RssCreditCardValue): void {
    this.value.set(next);
    this.onChangeCallback?.(next);
    this.onValidatorChangeCallback?.();
  }

  private normalizeIncoming(raw: Partial<RssCreditCardValue>): RssCreditCardValue {
    const brand = detectCardBrand(raw.number ?? '');
    return {
      number: formatCardNumber(raw.number ?? '', brand),
      holderName: raw.holderName ?? '',
      expiry: formatCardExpiry(raw.expiry ?? ''),
      cvv: formatCardCvv(raw.cvv ?? '', brand),
      brand,
    };
  }
}
