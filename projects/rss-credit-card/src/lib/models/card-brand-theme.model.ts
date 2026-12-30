import { RssCardBrand } from './card-brand.model';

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
