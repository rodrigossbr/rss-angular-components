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
