import { RssCardBrand } from './card-brand.model';

export interface RssCreditCardValue {
  readonly number: string;
  readonly holderName: string;
  readonly expiry: string;
  readonly cvv: string;
  readonly brand: RssCardBrand;
}

export const EMPTY_CREDIT_CARD_VALUE: RssCreditCardValue = {
  number: '',
  holderName: '',
  expiry: '',
  cvv: '',
  brand: 'unknown',
};
