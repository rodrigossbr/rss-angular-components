<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-credit-card/logo.png" alt="@rssbr/credit-card" width="180" />
</div>

# @rssbr/credit-card 💳

![npm version](https://img.shields.io/badge/version-1.0.2-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/credit--card-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/credit-card)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/credit-card?lang=en)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-credit-card/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-credit-card/README.pt-br.md">Leia em Português (PT-BR)</a></p>

Zero-dependency, SSR-safe Angular **interactive 3D credit card preview & payment form** library powered by **Signals**, featuring automatic brand detection & dynamic color transitions (**Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners, JCB**), smooth 3D flip on CVV focus, native input masks, Luhn validation, and native **Signal Forms (`[formField]`)** + **Reactive Forms (`ControlValueAccessor` + `Validator`)** support.

## Features

- **Zero runtime dependencies** (only `@angular/core`, `@angular/common`, and `@angular/forms >=17.0.0 <23.0.0` peer dependencies — no jQuery, Material, or external mask libraries).
- **2 Flexible Ways to Use:**
  - **`<rss-credit-card>`**: standalone 3D animated card preview (pair with your own Material, Tailwind, Bootstrap, or PrimeNG form).
  - **`<rss-credit-card-form>`**: plug-and-play complete payment form with native masks, automatic CVV 3D flip, inline validation, Signal `[(value)]`, **Angular 21 Signal Forms (`[formField]`)**, `[(ngModel)]`, and **Reactive Forms (`formControlName`)**.
- **Automatic Brand Detection & Dynamic Themes:** detects **Visa, Mastercard, Elo, American Express (`4-6-5` & 4-digit CVV), Hipercard, Discover, Diners Club (`4-6-4`), and JCB** from the first digits (BIN) and transitions smoothly to each brand's gradient and mark.
- **Smooth CSS 3D Flip & Field Highlight:** flips smoothly (`rotateY(180deg)`) when focusing the CVV input or clicking the card, and highlights the currently active section (`number`, `holder`, `expiry`, `cvv`).
- **Headless Utilities Exported:** `detectCardBrand`, `isValidLuhn`, `isValidExpiry`, `formatCardNumber`, `formatCardDisplayMask`, `formatCardExpiry`, `formatCardCvv`, and `validateCreditCard`.
- **i18n & Themeable:** built-in `RSS_CREDIT_CARD_LABELS_EN` & `RSS_CREDIT_CARD_LABELS_PT` presets + CSS Custom Properties (`--rss-cc-max-width`, `--rss-cc-radius`, `--rss-cc-border`, `--rss-cc-input-bg`, `--rss-cc-accent`, `--rss-cc-text`, `--rss-cc-error`).

> **Security Note:** This library handles UI presentation and client-side validation only. In production checkout flows, always tokenize card payloads directly with a PCI-DSS compliant payment gateway and never persist raw card numbers or CVV codes.

## Installation

```bash
npm install @rssbr/credit-card
```

## Quick Start

### 1. Plug-and-Play Complete Form (`<rss-credit-card-form>`)

```ts
import { Component, signal } from '@angular/core';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RSS_CREDIT_CARD_LABELS_EN,
  RssCreditCardFormComponent,
  RssCreditCardValue,
} from '@rssbr/credit-card';

@Component({
  selector: 'app-checkout',
  imports: [RssCreditCardFormComponent],
  template: `
    <rss-credit-card-form
      [(value)]="card"
      layout="horizontal"
      [showSubmitButton]="true"
      [labels]="labels"
      (cardSubmit)="onConfirm($event)"
    />
  `,
})
export class CheckoutComponent {
  protected readonly card = signal<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE);
  protected readonly labels = RSS_CREDIT_CARD_LABELS_EN;

  protected onConfirm(card: RssCreditCardValue): void {
    console.log('Ready for gateway tokenization:', card.brand);
  }
}
```

### 2. Angular 21 Signal Forms (`[formField]`)

```ts
import { Component, signal } from '@angular/core';
import { email, form, FormField, required, validate } from '@angular/forms/signals';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RssCreditCardFormComponent,
  validateCreditCard,
} from '@rssbr/credit-card';

@Component({
  selector: 'app-signal-checkout',
  imports: [FormField, RssCreditCardFormComponent],
  template: `
    <form (submit)="onSubmit($event)" novalidate>
      <input type="email" [formField]="checkoutForm.customerEmail" />
      <rss-credit-card-form [formField]="checkoutForm.card" layout="horizontal" />
      <button type="submit" [disabled]="!checkoutForm().valid()">Pay Now</button>
    </form>
  `,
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
      validateCreditCard(value()).valid ? undefined : { kind: 'credit-card' },
    );
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.checkoutForm().valid()) console.log(this.model());
  }
}
```

### 3. Angular Reactive Forms (`FormGroup` + `formControlName`)

```ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RssCreditCardFormComponent,
  RssCreditCardValue,
} from '@rssbr/credit-card';

@Component({
  selector: 'app-reactive-checkout',
  imports: [ReactiveFormsModule, RssCreditCardFormComponent],
  template: `
    <form [formGroup]="checkoutForm" (ngSubmit)="onSubmit()">
      <input type="email" formControlName="customerEmail" />
      <rss-credit-card-form formControlName="card" layout="horizontal" />
      <button type="submit" [disabled]="checkoutForm.invalid">Pay Now</button>
    </form>
  `,
})
export class ReactiveCheckoutComponent {
  protected readonly checkoutForm = new FormGroup({
    customerEmail: new FormControl('customer@example.com', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    card: new FormControl<RssCreditCardValue>(EMPTY_CREDIT_CARD_VALUE, { nonNullable: true }),
  });

  protected onSubmit(): void {
    if (this.checkoutForm.valid) console.log(this.checkoutForm.getRawValue());
  }
}
```

### 4. Standalone 3D Card (`<rss-credit-card>`)

```ts
import { Component, signal } from '@angular/core';
import { RssCreditCardComponent } from '@rssbr/credit-card';

@Component({
  selector: 'app-custom-card',
  imports: [RssCreditCardComponent],
  template: `
    <rss-credit-card
      [number]="number()"
      [holderName]="holder()"
      [expiry]="expiry()"
      [cvv]="cvv()"
      [(flipped)]="cvvFocused"
      [activeField]="cvvFocused() ? 'cvv' : 'number'"
    />
  `,
})
export class CustomCardComponent {
  protected readonly number = signal('4532 0151 1283 0366');
  protected readonly holder = signal('RODRIGO S SANTOS');
  protected readonly expiry = signal('08/30');
  protected readonly cvv = signal('412');
  protected readonly cvvFocused = signal(false);
}
```

## Inputs & Outputs (`<rss-credit-card>`)

| Name | Kind | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `number` | `input` | `string` | `''` | Card number (masked dynamically as you type). |
| `holderName` | `input` | `string` | `''` | Cardholder name rendered on the front face. |
| `expiry` | `input` | `string` | `''` | Expiry date (`MM/YY`). |
| `cvv` | `input` | `string` | `''` | Security code rendered on the back face. |
| `brand` | `input` | `RssCardBrand \| null` | `null` | Optional brand override (auto-detected from `number` when `null`). |
| `flipped` | `model` | `boolean` | `false` | Two-way bindable flip state (`true` shows back/CVV face). |
| `activeField` | `input` | `'number' \| 'holder' \| 'expiry' \| 'cvv' \| null` | `null` | Highlights the active section on the card. |
| `flipOnClick` | `input` | `boolean` | `true` | Allows flipping by clicking or pressing Enter/Space on the card. |
| `maskCvv` | `input` | `boolean` | `false` | Masks CVV digits with `•` on the back face. |
| `labels` | `input` | `Partial<RssCreditCardLabels>` | `RSS_CREDIT_CARD_LABELS_EN` | Customizable card captions and placeholders. |
| `customGradient` | `input` | `string \| null` | `null` | Optional custom CSS gradient overriding the detected brand theme. |

## Inputs & Outputs (`<rss-credit-card-form>`)

| Name | Kind | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `value` | `model` | `RssCreditCardValue` | `EMPTY_CREDIT_CARD_VALUE` | Two-way bindable card state (also works via `formControlName` / `[(ngModel)]`). |
| `layout` | `input` | `'vertical' \| 'horizontal'` | `'vertical'` | Stacked or side-by-side layout (auto-stacks on mobile). |
| `showCard` | `input` | `boolean` | `true` | Shows or hides the 3D card preview above/beside the inputs. |
| `showValidation` | `input` | `boolean` | `true` | Shows inline validation messages on touched/submitted fields. |
| `showSubmitButton` | `input` | `boolean` | `false` | Renders a built-in submit button emitting `cardSubmit` when valid. |
| `maskCvv` | `input` | `boolean` | `false` | Masks the CVV input (`type="password"`) and back card display. |
| `disabled` | `input` | `boolean` | `false` | Disables all inputs and submit button. |
| `labels` | `input` | `Partial<RssCreditCardLabels>` | `RSS_CREDIT_CARD_LABELS_EN` | Custom labels & error messages (`RSS_CREDIT_CARD_LABELS_PT` included). |
| `validityChange` | `output` | `RssCreditCardValidation` | — | Emits `{ valid, brand, errors }` on every change. |
| `brandChange` | `output` | `RssCardBrand` | — | Emits whenever the detected card brand changes. |
| `cardSubmit` | `output` | `RssCreditCardValue` | — | Emits the validated card payload on form submission. |

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-credit-card/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
