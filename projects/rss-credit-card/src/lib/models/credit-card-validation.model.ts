import { RssCardBrand } from './card-brand.model';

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
