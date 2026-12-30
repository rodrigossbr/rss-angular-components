export type RssCardBrand =
  | 'unknown'
  | 'visa'
  | 'mastercard'
  | 'amex'
  | 'elo'
  | 'hipercard'
  | 'discover'
  | 'diners'
  | 'jcb';

export type RssCardField = 'number' | 'holder' | 'expiry' | 'cvv' | null;

export type RssCreditCardLayout = 'vertical' | 'horizontal';

export interface RssCardBrandTheme {
  readonly brand: RssCardBrand;
  readonly label: string;
  readonly gradient: string;
  readonly accent: string;
  readonly groups: readonly number[];
  readonly maxLength: number;
  readonly validLengths?: readonly number[];
  readonly cvvLength: 3 | 4;
}

export interface RssCreditCardValue {
  readonly number: string;
  readonly holderName: string;
  readonly expiry: string;
  readonly cvv: string;
  readonly brand: RssCardBrand;
}

export interface RssCreditCardErrors {
  readonly number?: 'required' | 'incomplete' | 'invalid';
  readonly holderName?: 'required' | 'too-short';
  readonly expiry?: 'required' | 'invalid' | 'expired';
  readonly cvv?: 'required' | 'incomplete';
}

export interface RssCreditCardValidation {
  readonly valid: boolean;
  readonly brand: RssCardBrand;
  readonly errors: RssCreditCardErrors;
}

export interface RssCreditCardLabels {
  readonly cardHolderCaption: string;
  readonly cardHolderPlaceholder: string;
  readonly expiresCaption: string;
  readonly cvvCaption: string;
  readonly numberLabel: string;
  readonly numberPlaceholder: string;
  readonly holderLabel: string;
  readonly holderPlaceholder: string;
  readonly expiryLabel: string;
  readonly expiryPlaceholder: string;
  readonly cvvLabel: string;
  readonly cvvPlaceholder: string;
  readonly submitLabel: string;
  readonly flipAriaLabel: string;
  readonly securityStripLabel: string;
  readonly securityCodeHintSuffix?: string;
  readonly errorNumberRequired: string;
  readonly errorNumberIncomplete: string;
  readonly errorNumberInvalid: string;
  readonly errorHolderRequired: string;
  readonly errorHolderShort: string;
  readonly errorExpiryRequired: string;
  readonly errorExpiryInvalid: string;
  readonly errorExpiryExpired: string;
  readonly errorCvvRequired: string;
  readonly errorCvvIncomplete: string;
}

export const EMPTY_CREDIT_CARD_VALUE: RssCreditCardValue = {
  number: '',
  holderName: '',
  expiry: '',
  cvv: '',
  brand: 'unknown',
};

export const RSS_CREDIT_CARD_LABELS_EN: RssCreditCardLabels = {
  cardHolderCaption: 'Card Holder',
  cardHolderPlaceholder: 'FULL NAME',
  expiresCaption: 'Valid Thru',
  cvvCaption: 'CVV',
  numberLabel: 'Card Number',
  numberPlaceholder: '0000 0000 0000 0000',
  holderLabel: 'Cardholder Name',
  holderPlaceholder: 'As printed on card',
  expiryLabel: 'Expiry (MM/YY)',
  expiryPlaceholder: 'MM/YY',
  cvvLabel: 'Security Code (CVV)',
  cvvPlaceholder: '123',
  submitLabel: 'Confirm Card',
  flipAriaLabel: 'Flip credit card',
  securityStripLabel: 'AUTHORIZED SIGNATURE',
  securityCodeHintSuffix: 'digit security code',
  errorNumberRequired: 'Card number is required.',
  errorNumberIncomplete: 'Card number is incomplete.',
  errorNumberInvalid: 'Invalid card number (Luhn check failed).',
  errorHolderRequired: 'Cardholder name is required.',
  errorHolderShort: 'Enter the full name on the card.',
  errorExpiryRequired: 'Expiry date is required.',
  errorExpiryInvalid: 'Invalid expiry date (use MM/YY).',
  errorExpiryExpired: 'This card is expired.',
  errorCvvRequired: 'Security code is required.',
  errorCvvIncomplete: 'Security code is incomplete.',
};

export const RSS_CREDIT_CARD_LABELS_PT: RssCreditCardLabels = {
  cardHolderCaption: 'Titular',
  cardHolderPlaceholder: 'NOME NO CARTÃO',
  expiresCaption: 'Validade',
  cvvCaption: 'CVV',
  numberLabel: 'Número do Cartão',
  numberPlaceholder: '0000 0000 0000 0000',
  holderLabel: 'Nome do Titular',
  holderPlaceholder: 'Como impresso no cartão',
  expiryLabel: 'Validade (MM/AA)',
  expiryPlaceholder: 'MM/AA',
  cvvLabel: 'Código de Segurança (CVV)',
  cvvPlaceholder: '123',
  submitLabel: 'Confirmar Cartão',
  flipAriaLabel: 'Virar cartão de crédito',
  securityStripLabel: 'ASSINATURA AUTORIZADA',
  securityCodeHintSuffix: 'dígitos (código de segurança)',
  errorNumberRequired: 'Informe o número do cartão.',
  errorNumberIncomplete: 'Número do cartão incompleto.',
  errorNumberInvalid: 'Número de cartão inválido.',
  errorHolderRequired: 'Informe o nome do titular.',
  errorHolderShort: 'Digite o nome completo impresso no cartão.',
  errorExpiryRequired: 'Informe a validade do cartão.',
  errorExpiryInvalid: 'Validade inválida (use MM/AA).',
  errorExpiryExpired: 'Este cartão está vencido.',
  errorCvvRequired: 'Informe o código de segurança.',
  errorCvvIncomplete: 'Código de segurança incompleto.',
};

export const RSS_CARD_BRAND_THEMES: Readonly<Record<RssCardBrand, RssCardBrandTheme>> = {
  unknown: {
    brand: 'unknown',
    label: 'Card',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 52%, #0d9488 100%)',
    accent: '#38bdf8',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
  visa: {
    brand: 'visa',
    label: 'Visa',
    gradient: 'linear-gradient(135deg, #0c1b4d 0%, #1a3ea8 52%, #2563eb 100%)',
    accent: '#60a5fa',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
  mastercard: {
    brand: 'mastercard',
    label: 'Mastercard',
    gradient: 'linear-gradient(135deg, #111827 0%, #27272a 55%, #7c2d12 100%)',
    accent: '#f97316',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
  amex: {
    brand: 'amex',
    label: 'American Express',
    gradient: 'linear-gradient(135deg, #0f3d56 0%, #0e7490 54%, #14b8a6 100%)',
    accent: '#5eead4',
    groups: [4, 6, 5],
    maxLength: 15,
    cvvLength: 4,
  },
  elo: {
    brand: 'elo',
    label: 'Elo',
    gradient: 'linear-gradient(135deg, #09090b 0%, #1e293b 58%, #854d0e 100%)',
    accent: '#facc15',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
  hipercard: {
    brand: 'hipercard',
    label: 'Hipercard',
    gradient: 'linear-gradient(135deg, #450a0a 0%, #991b1b 55%, #dc2626 100%)',
    accent: '#fca5a5',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
  discover: {
    brand: 'discover',
    label: 'Discover',
    gradient: 'linear-gradient(135deg, #1c1917 0%, #431407 52%, #ea580c 100%)',
    accent: '#fb923c',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
  diners: {
    brand: 'diners',
    label: 'Diners Club',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #334155 54%, #0284c7 100%)',
    accent: '#7dd3fc',
    groups: [4, 6, 4],
    maxLength: 16,
    validLengths: [14, 16],
    cvvLength: 3,
  },
  jcb: {
    brand: 'jcb',
    label: 'JCB',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #0f766e 52%, #1d4ed8 100%)',
    accent: '#34d399',
    groups: [4, 4, 4, 4],
    maxLength: 16,
    cvvLength: 3,
  },
};
