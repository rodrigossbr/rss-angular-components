import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { email, form, FormField, required, validate } from '@angular/forms/signals';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RSS_CREDIT_CARD_LABELS_EN,
  RSS_CREDIT_CARD_LABELS_PT,
  RssCardBrand,
  RssCreditCardComponent,
  RssCreditCardFormComponent,
  RssCreditCardLabels,
  RssCreditCardLayout,
  RssCreditCardUtils,
  RssCreditCardValidation,
  RssCreditCardValue,
} from 'rss-credit-card';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

interface TestCardPreset {
  readonly label: string;
  readonly brand: RssCardBrand;
  readonly value: RssCreditCardValue;
}

type CreditCardFormMode = 'signal' | 'signal-forms' | 'reactive-forms';

type CreditCardEvent =
  | { readonly kind: 'initial' }
  | { readonly kind: 'preset'; readonly label: string }
  | { readonly kind: 'brand'; readonly brand: RssCardBrand }
  | { readonly kind: 'submitted'; readonly brand: RssCardBrand; readonly last4: string }
  | {
      readonly kind: 'signalSubmitted';
      readonly email: string;
      readonly brand: RssCardBrand;
      readonly last4: string;
    }
  | {
      readonly kind: 'reactiveSubmitted';
      readonly email: string;
      readonly brand: RssCardBrand;
      readonly last4: string;
    }
  | { readonly kind: 'cleared' };

@Component({
  selector: 'app-credit-card-page',
  imports: [
    NgOptimizedImage,
    FormsModule,
    ReactiveFormsModule,
    FormField,
    RssCreditCardComponent,
    RssCreditCardFormComponent,
    CodeSnippet,
    JsonSection,
  ],
  templateUrl: './credit-card-page.html',
  styleUrl: './credit-card-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreditCardPage {
  protected readonly i18n = inject(PlaygroundI18nService);
  protected readonly directCardFormRef = viewChild<RssCreditCardFormComponent>('directCardForm');
  protected readonly reactiveCardFormRef =
    viewChild<RssCreditCardFormComponent>('reactiveCardForm');

  protected readonly formMode = signal<CreditCardFormMode>('signal');
  protected readonly cardValue = signal<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE);
  protected readonly layout = signal<RssCreditCardLayout>('horizontal');
  protected readonly maskCvv = signal<boolean>(false);
  protected readonly showValidation = signal<boolean>(true);
  protected readonly showSubmitButton = signal<boolean>(true);
  protected readonly standaloneFlipped = signal<boolean>(false);
  protected readonly lastValidation = signal<RssCreditCardValidation>(
    RssCreditCardUtils.validateCreditCard(EMPTY_CREDIT_CARD_VALUE),
  );

  // Angular 21 Signal Forms (@angular/forms/signals)
  protected readonly signalCheckoutModel = signal({
    customerEmail: 'rodrigo@rss.dev',
    card: EMPTY_CREDIT_CARD_VALUE,
  });

  protected readonly signalCheckoutForm = form(this.signalCheckoutModel, (f) => {
    required(f.customerEmail);
    email(f.customerEmail);
    validate(f.card, ({ value }) =>
      RssCreditCardUtils.validateCreditCard(value()).valid ? undefined : { kind: 'credit-card' },
    );
  });

  // Angular Reactive Forms (@angular/forms)
  protected readonly reactiveCheckoutForm = new FormGroup({
    customerEmail: new FormControl('rodrigo@rss.dev', {
      nonNullable: true,
      validators: [(control) => Validators.required(control), (control) => Validators.email(control)],
    }),
    card: new FormControl<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE, {
      nonNullable: true,
    }),
  });

  private readonly reactiveFormValue = toSignal(this.reactiveCheckoutForm.valueChanges, {
    initialValue: this.reactiveCheckoutForm.getRawValue(),
  });

  private readonly reactiveFormStatus = toSignal(this.reactiveCheckoutForm.statusChanges, {
    initialValue: this.reactiveCheckoutForm.status,
  });

  private readonly eventState = signal<CreditCardEvent>({ kind: 'initial' });
  protected readonly lastEvent = computed<string>(() => {
    const t = this.i18n.t().creditCard;
    const evt = this.eventState();
    switch (evt.kind) {
      case 'preset':
        return `${t.evtPresetApplied} ${evt.label}`;
      case 'brand':
        return `${t.evtBrandDetected} ${evt.brand.toUpperCase()}`;
      case 'submitted':
        return `${t.evtSubmitted} ${evt.brand.toUpperCase()} •••• ${evt.last4}`;
      case 'signalSubmitted':
        return `${t.evtSignalSubmitted} ${evt.email} · ${evt.brand.toUpperCase()} •••• ${evt.last4}`;
      case 'reactiveSubmitted':
        return `${t.evtReactiveSubmitted} ${evt.email} · ${evt.brand.toUpperCase()} •••• ${evt.last4}`;
      case 'cleared':
        return t.evtCleared;
      default:
        return t.initialEvent;
    }
  });

  protected readonly cardLabels = computed<RssCreditCardLabels>(() =>
    this.i18n.isPt() ? RSS_CREDIT_CARD_LABELS_PT : RSS_CREDIT_CARD_LABELS_EN,
  );

  protected readonly activeCardValue = computed<RssCreditCardValue>(() => {
    const mode = this.formMode();
    if (mode === 'signal-forms') {
      return this.signalCheckoutModel().card;
    }
    if (mode === 'reactive-forms') {
      return this.reactiveFormValue().card ?? EMPTY_CREDIT_CARD_VALUE;
    }
    return this.cardValue();
  });

  protected readonly isActiveFormValid = computed<boolean>(() => {
    const mode = this.formMode();
    if (mode === 'signal-forms') {
      return this.signalCheckoutForm().valid();
    }
    if (mode === 'reactive-forms') {
      return this.reactiveFormStatus() === 'VALID';
    }
    return this.lastValidation().valid;
  });

  protected readonly testPresets: readonly TestCardPreset[] = [
    {
      label: 'Visa',
      brand: 'visa',
      value: {
        number: '4532 0151 1283 0366',
        holderName: 'RODRIGO S SANTOS',
        expiry: '08/30',
        cvv: '412',
        brand: 'visa',
      },
    },
    {
      label: 'Mastercard',
      brand: 'mastercard',
      value: {
        number: '5425 2334 3010 9903',
        holderName: 'MARIA OLIVEIRA',
        expiry: '11/29',
        cvv: '829',
        brand: 'mastercard',
      },
    },
    {
      label: 'Elo',
      brand: 'elo',
      value: {
        number: '6362 9700 0000 0003',
        holderName: 'CARLOS PEREIRA',
        expiry: '05/31',
        cvv: '504',
        brand: 'elo',
      },
    },
    {
      label: 'Amex (4 CVV)',
      brand: 'amex',
      value: {
        number: '3782 822463 10005',
        holderName: 'ANA PAULA COSTA',
        expiry: '09/30',
        cvv: '7890',
        brand: 'amex',
      },
    },
    {
      label: 'Hipercard',
      brand: 'hipercard',
      value: {
        number: '6062 8200 0000 0003',
        holderName: 'LUCAS FERREIRA',
        expiry: '04/30',
        cvv: '318',
        brand: 'hipercard',
      },
    },
    {
      label: 'Discover',
      brand: 'discover',
      value: {
        number: '6011 1111 1111 1117',
        holderName: 'JULIA MENDES',
        expiry: '10/30',
        cvv: '642',
        brand: 'discover',
      },
    },
    {
      label: 'Diners',
      brand: 'diners',
      value: {
        number: '3056 930902 5904',
        holderName: 'PAULO HENRIQUE',
        expiry: '07/30',
        cvv: '219',
        brand: 'diners',
      },
    },
    {
      label: 'JCB',
      brand: 'jcb',
      value: {
        number: '3530 1113 3330 0000',
        holderName: 'KENJI TANAKA',
        expiry: '12/30',
        cvv: '905',
        brand: 'jcb',
      },
    },
  ];

  protected readonly stateSnapshot = computed(() => {
    const mode = this.formMode();
    const val = this.activeCardValue();
    const validation = RssCreditCardUtils.validateCreditCard(val);
    const customerEmail =
      mode === 'signal-forms'
        ? this.signalCheckoutModel().customerEmail
        : mode === 'reactive-forms'
          ? (this.reactiveFormValue().customerEmail ?? '')
          : undefined;
    return {
      formMode: mode,
      ...(customerEmail !== undefined ? { customerEmail } : {}),
      formValid: this.isActiveFormValid(),
      brand: validation.brand,
      cardValid: validation.valid,
      errors: validation.errors,
      value: {
        number: val.number,
        holderName: val.holderName,
        expiry: val.expiry,
        cvv: this.maskCvv() ? '•'.repeat(val.cvv.length) : val.cvv,
      },
    };
  });

  protected readonly formSnippet = `import { Component, signal } from '@angular/core';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RSS_CREDIT_CARD_LABELS_EN,
  RssCreditCardFormComponent,
  RssCreditCardValue,
} from '@rssbr/credit-card';

@Component({
  selector: 'app-checkout',
  imports: [RssCreditCardFormComponent],
  template: \`
    <rss-credit-card-form
      [(value)]="card"
      layout="horizontal"
      [showSubmitButton]="true"
      [labels]="labels"
      (cardSubmit)="onConfirm($event)"
    />
  \`,
})
export class CheckoutComponent {
  protected readonly card = signal<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE);
  protected readonly labels = RSS_CREDIT_CARD_LABELS_EN;

  protected onConfirm(card: RssCreditCardValue): void {
    console.log('Tokenize with payment gateway:', card.brand);
  }
}`;

  protected readonly signalFormsSnippet = `import { Component, signal } from '@angular/core';
import { email, form, FormField, required, validate } from '@angular/forms/signals';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RssCreditCardFormComponent,
  RssCreditCardUtils,
} from '@rssbr/credit-card';

@Component({
  selector: 'app-signal-checkout',
  imports: [FormField, RssCreditCardFormComponent],
  template: \`
    <form (submit)="onSubmit($event)" novalidate>
      <input type="email" [formField]="checkoutForm.customerEmail" />
      <rss-credit-card-form [formField]="checkoutForm.card" layout="horizontal" />
      <button type="submit" [disabled]="!checkoutForm().valid()">Pay Now</button>
    </form>
  \`,
})
export class SignalCheckoutComponent {
  protected readonly model = signal({
    customerEmail: 'customer@example.com',
    card: EMPTY_CREDIT_CARD_VALUE,
  });

  protected readonly checkoutForm = form(this.model, (f) => {
    required(f.customerEmail);
    email(f.customerEmail);
    validate(f.card, ({ value }) =>
      RssCreditCardUtils.validateCreditCard(value()).valid ? undefined : { kind: 'credit-card' },
    );
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.checkoutForm().valid()) {
      console.log('Signal Form payload:', this.model());
    }
  }
}`;

  protected readonly reactiveFormsSnippet = `import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RssCreditCardFormComponent,
  RssCreditCardValue,
} from '@rssbr/credit-card';

@Component({
  selector: 'app-reactive-checkout',
  imports: [ReactiveFormsModule, RssCreditCardFormComponent],
  template: \`
    <form [formGroup]="checkoutForm" (ngSubmit)="onSubmit()">
      <input type="email" formControlName="customerEmail" />
      <!-- ControlValueAccessor + NG_VALIDATORS built in automatically -->
      <rss-credit-card-form formControlName="card" layout="horizontal" />
      <button type="submit" [disabled]="checkoutForm.invalid">Pay Now</button>
    </form>
  \`,
})
export class ReactiveCheckoutComponent {
  protected readonly checkoutForm = new FormGroup({
    customerEmail: new FormControl('customer@example.com', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    card: new FormControl<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE, {
      nonNullable: true,
    }),
  });

  protected onSubmit(): void {
    if (this.checkoutForm.valid) {
      console.log('Reactive Form payload:', this.checkoutForm.getRawValue());
    }
  }
}`;

  protected readonly standaloneSnippet = `import { Component, signal } from '@angular/core';
import { RssCreditCardComponent } from '@rssbr/credit-card';

@Component({
  selector: 'app-custom-card-preview',
  imports: [RssCreditCardComponent],
  template: \`
    <!-- Use standalone with your own Material, Tailwind, or PrimeNG form -->
    <rss-credit-card
      [number]="number()"
      [holderName]="holder()"
      [expiry]="expiry()"
      [cvv]="cvv()"
      [(flipped)]="cvvFocused"
      [activeField]="cvvFocused() ? 'cvv' : 'number'"
    />
  \`,
})
export class CustomCardPreviewComponent {
  protected readonly number = signal('4532 0151 1283 0366');
  protected readonly holder = signal('RODRIGO S SANTOS');
  protected readonly expiry = signal('08/30');
  protected readonly cvv = signal('412');
  protected readonly cvvFocused = signal(false);
}`;

  protected applyPreset(preset: TestCardPreset): void {
    const next = { ...preset.value };
    this.cardValue.set(next);
    this.signalCheckoutForm.card().value.set(next);
    this.reactiveCheckoutForm.controls.card.setValue(next);
    this.eventState.set({ kind: 'preset', label: preset.label });
  }

  protected clearCard(): void {
    const empty = { ...EMPTY_CREDIT_CARD_VALUE };
    this.directCardFormRef()?.reset();
    this.reactiveCardFormRef()?.reset();
    this.cardValue.set(empty);
    this.signalCheckoutForm.card().value.set(empty);
    this.reactiveCheckoutForm.controls.card.setValue(empty);
    this.eventState.set({ kind: 'cleared' });
  }

  protected onBrandChange(brand: RssCardBrand): void {
    if (brand !== 'unknown') {
      this.eventState.set({ kind: 'brand', brand });
    }
  }

  protected onValidityChange(validation: RssCreditCardValidation): void {
    this.lastValidation.set(validation);
  }

  protected onCardSubmit(card: RssCreditCardValue): void {
    const digits = card.number.replace(/\D/g, '');
    const last4 = digits.slice(-4);
    this.eventState.set({ kind: 'submitted', brand: card.brand, last4 });
  }

  protected onSignalCheckoutSubmit(event: Event): void {
    event.preventDefault();
    this.signalCheckoutForm.customerEmail().markAsTouched();
    this.signalCheckoutForm.card().markAsTouched();
    if (!this.signalCheckoutForm().valid()) {
      return;
    }
    const { customerEmail, card } = this.signalCheckoutModel();
    const last4 = card.number.replace(/\D/g, '').slice(-4);
    this.eventState.set({
      kind: 'signalSubmitted',
      email: customerEmail,
      brand: card.brand,
      last4,
    });
  }

  protected onReactiveCheckoutSubmit(): void {
    this.reactiveCheckoutForm.markAllAsTouched();
    this.reactiveCardFormRef()?.markAllTouched();
    if (this.reactiveCheckoutForm.invalid) {
      return;
    }
    const { customerEmail, card } = this.reactiveCheckoutForm.getRawValue();
    const last4 = card.number.replace(/\D/g, '').slice(-4);
    this.eventState.set({
      kind: 'reactiveSubmitted',
      email: customerEmail,
      brand: card.brand,
      last4,
    });
  }
}
