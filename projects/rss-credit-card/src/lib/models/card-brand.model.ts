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
