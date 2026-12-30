<div align="center">
  <img src="https://raw.githubusercontent.com/rodrigossbr/rss-angular-libs/master/projects/rss-credit-card/logo.png" alt="@rssbr/credit-card" width="180" />
</div>

# @rssbr/credit-card 💳

![npm version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)
[![npm](https://img.shields.io/badge/npm-@rssbr/credit--card-cb3837?style=flat-square&logo=npm)](https://www.npmjs.com/package/@rssbr/credit-card)
[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-angular-libs/credit-card?lang=pt)
![Angular](https://img.shields.io/badge/Angular-17%2B-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-credit-card/LICENSE)

<p><a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-credit-card/README.md">Read in English</a></p>

Biblioteca Angular **zero-dependency** e **SSR-safe** para **cartão de crédito 3D interativo e formulário de pagamento** com **Signals**, detecção automática de bandeira e troca dinâmica de cores (**Visa, Mastercard, Elo, Amex, Hipercard, Discover, Diners e JCB**), flip 3D suave ao focar o CVV, máscaras nativas, validação pelo algoritmo de **Luhn** e suporte nativo a **Signal Forms (`[formField]`)** e **Reactive Forms (`ControlValueAccessor` + `Validator`)**.

## Recursos

- **Zero dependências externas em runtime** (apenas `@angular/core`, `@angular/common` e `@angular/forms >=17.0.0 <23.0.0` como peerDependencies — sem jQuery, Material ou libs externas de máscara).
- **2 Formas Flexíveis de Uso:**
  - **`<rss-credit-card>`**: cartão 3D animado avulso para conectar ao seu próprio formulário (Material, Tailwind, Bootstrap ou PrimeNG).
  - **`<rss-credit-card-form>`**: formulário completo plug-and-play com máscaras nativas, flip 3D automático no CVV, validação inline, Signal `[(value)]`, **Angular 21 Signal Forms (`[formField]`)**, `[(ngModel)]` e **Reactive Forms (`formControlName`)**.
- **Detecção Automática de Bandeira e Temas Dinâmicos:** reconhece **Visa, Mastercard, Elo, American Express (`4-6-5` e CVV de 4 dígitos), Hipercard, Discover, Diners Club (`4-6-4`) e JCB** pelos primeiros dígitos (BIN) e alterna suavemente o gradiente e a marca do cartão.
- **Flip 3D em CSS Puro e Destaque do Campo Ativo:** gira suavemente (`rotateY(180deg)`) ao focar o campo CVV ou clicar no cartão, destacando em tempo real a seção sendo digitada (`number`, `holder`, `expiry`, `cvv`).
- **Utilitários Headless Exportados:** `detectCardBrand`, `isValidLuhn`, `isValidExpiry`, `formatCardNumber`, `formatCardDisplayMask`, `formatCardExpiry`, `formatCardCvv` e `validateCreditCard`.
- **Bilíngue e Customizável:** presets prontos `RSS_CREDIT_CARD_LABELS_PT` e `RSS_CREDIT_CARD_LABELS_EN` + variáveis CSS (`--rss-cc-max-width`, `--rss-cc-radius`, `--rss-cc-border`, `--rss-cc-input-bg`, `--rss-cc-accent`, `--rss-cc-text`, `--rss-cc-error`).

> **Nota de Segurança:** Esta biblioteca cuida apenas da interface e validação no cliente. Em produção, sempre envie os dados diretamente para tokenização em um gateway compatível com PCI-DSS e nunca armazene número completo ou CVV em storage/banco.

## Instalação

```bash
npm install @rssbr/credit-card
```

## Uso Rápido

### 1. Formulário Completo Plug-and-Play (`<rss-credit-card-form>`)

```ts
import { Component, signal } from '@angular/core';
import {
  EMPTY_CREDIT_CARD_VALUE,
  RSS_CREDIT_CARD_LABELS_PT,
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
  protected readonly labels = RSS_CREDIT_CARD_LABELS_PT;

  protected onConfirm(card: RssCreditCardValue): void {
    console.log('Pronto para tokenização no gateway:', card.brand);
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
      <button type="submit" [disabled]="!checkoutForm().valid()">Pagar Agora</button>
    </form>
  `,
})
export class SignalCheckoutComponent {
  protected readonly model = signal({
    customerEmail: 'cliente@exemplo.com',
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
      <button type="submit" [disabled]="checkoutForm.invalid">Pagar Agora</button>
    </form>
  `,
})
export class ReactiveCheckoutComponent {
  protected readonly checkoutForm = new FormGroup({
    customerEmail: new FormControl('cliente@exemplo.com', {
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

### 4. Cartão 3D Avulso (`<rss-credit-card>`)

```ts
import { Component, signal } from '@angular/core';
import { RssCreditCardComponent } from '@rssbr/credit-card';

@Component({
  selector: 'app-cartao-customizado',
  imports: [RssCreditCardComponent],
  template: `
    <rss-credit-card
      [number]="number()"
      [holderName]="holder()"
      [expiry]="expiry()"
      [cvv]="cvv()"
      [(flipped)]="cvvFocado"
      [activeField]="cvvFocado() ? 'cvv' : 'number'"
    />
  `,
})
export class CartaoCustomizadoComponent {
  protected readonly number = signal('4532 0151 1283 0366');
  protected readonly holder = signal('RODRIGO S SANTOS');
  protected readonly expiry = signal('08/30');
  protected readonly cvv = signal('412');
  protected readonly cvvFocado = signal(false);
}
```

## Inputs & Outputs (`<rss-credit-card>`)

| Nome | Tipo | Assinatura | Padrão | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `number` | `input` | `string` | `''` | Número do cartão (mascarado dinamicamente durante a digitação). |
| `holderName` | `input` | `string` | `''` | Nome do titular exibido na frente do cartão. |
| `expiry` | `input` | `string` | `''` | Data de validade (`MM/AA`). |
| `cvv` | `input` | `string` | `''` | Código de segurança exibido no verso do cartão. |
| `brand` | `input` | `RssCardBrand \| null` | `null` | Sobrescrita opcional de bandeira (detectada automaticamente quando `null`). |
| `flipped` | `model` | `boolean` | `false` | Estado de giro com two-way binding (`true` exibe o verso/CVV). |
| `activeField` | `input` | `'number' \| 'holder' \| 'expiry' \| 'cvv' \| null` | `null` | Destaca a seção ativa no cartão. |
| `flipOnClick` | `input` | `boolean` | `true` | Permite virar o cartão ao clicar ou pressionar Enter/Espaço. |
| `maskCvv` | `input` | `boolean` | `false` | Oculta os dígitos do CVV com `•` no verso do cartão. |
| `labels` | `input` | `Partial<RssCreditCardLabels>` | `RSS_CREDIT_CARD_LABELS_EN` | Rótulos e placeholders customizáveis (`RSS_CREDIT_CARD_LABELS_PT` incluso). |
| `customGradient` | `input` | `string \| null` | `null` | Gradiente CSS customizado opcional no lugar do tema da bandeira. |

## Inputs & Outputs (`<rss-credit-card-form>`)

| Nome | Tipo | Assinatura | Padrão | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `value` | `model` | `RssCreditCardValue` | `EMPTY_CREDIT_CARD_VALUE` | Estado reativo com two-way binding (também compatível com `formControlName` / `[(ngModel)]`). |
| `layout` | `input` | `'vertical' \| 'horizontal'` | `'vertical'` | Layout empilhado ou lado a lado (empilha automaticamente no mobile). |
| `showCard` | `input` | `boolean` | `true` | Exibe ou oculta o preview 3D do cartão. |
| `showValidation` | `input` | `boolean` | `true` | Exibe mensagens de validação inline nos campos tocados/enviados. |
| `showSubmitButton` | `input` | `boolean` | `false` | Exibe botão de confirmação que dispara `cardSubmit` quando válido. |
| `maskCvv` | `input` | `boolean` | `false` | Mascara o campo CVV (`type="password"`) e o verso do cartão. |
| `disabled` | `input` | `boolean` | `false` | Desabilita todos os campos e o botão de envio. |
| `labels` | `input` | `Partial<RssCreditCardLabels>` | `RSS_CREDIT_CARD_LABELS_EN` | Rótulos e mensagens de erro customizáveis (`RSS_CREDIT_CARD_LABELS_PT` incluso). |
| `validityChange` | `output` | `RssCreditCardValidation` | — | Emite `{ valid, brand, errors }` a cada atualização. |
| `brandChange` | `output` | `RssCardBrand` | — | Emite sempre que a bandeira detectada muda. |
| `cardSubmit` | `output` | `RssCreditCardValue` | — | Emite o payload validado ao submeter o formulário. |

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="https://github.com/rodrigossbr/rss-angular-libs/blob/master/projects/rss-credit-card/LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
