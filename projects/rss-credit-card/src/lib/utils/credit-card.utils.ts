import {
  RSS_CARD_BRAND_THEMES,
  RssCardBrand,
  RssCardBrandTheme,
  RssCreditCardErrors,
  RssCreditCardValidation,
  RssCreditCardValue,
} from '../models/credit-card.models';

const ELO_PREFIXES: readonly RegExp[] = [
  /^4011(78|79)/,
  /^43(1274|8935)/,
  /^45(1416|7393|763[12])/,
  /^50(4175|6699|67[0-6]\d|677[0-8]|9\d{3})/,
  /^627780/,
  /^63(6297|6368|6369)/,
  /^65(003[1-3]|003[5-9]|004\d|005[01]|04(0[5-9]|[1-3]\d)|04(8[5-9]|9\d)|05([0-2]\d|3[0-8])|05(4[1-9]|[5-8]\d|9[0-8])|07(0\d|1[0-8])|072[0-7]|09(0[1-9]|[1-6]\d|7[0-8])|16(5[2-9]|[67]\d)|50(0\d|1\d|2[1-9]|[34]\d|5[0-8]))/,
];

const HIPERCARD_PATTERN = /^(606282|3841(00|40|60))/;
const AMEX_PATTERN = /^3[47]/;
const DINERS_PATTERN = /^3(?:0[0-5]|[689])/;
const JCB_PATTERN = /^35(2[89]|[3-8]\d)/;
const DISCOVER_PATTERN = /^(6011|65|64[4-9])/;
const MASTERCARD_PATTERN = /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/;

export function stripNonDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectCardBrand(cardNumber: string): RssCardBrand {
  const digits = stripNonDigits(cardNumber);
  if (!digits) {
    return 'unknown';
  }

  // Check Brazilian & specific BIN ranges before broad Visa/Mastercard prefixes
  if (ELO_PREFIXES.some((pattern) => pattern.test(digits))) {
    return 'elo';
  }
  if (HIPERCARD_PATTERN.test(digits)) {
    return 'hipercard';
  }
  if (AMEX_PATTERN.test(digits)) {
    return 'amex';
  }
  if (DINERS_PATTERN.test(digits)) {
    return 'diners';
  }
  if (JCB_PATTERN.test(digits)) {
    return 'jcb';
  }
  if (DISCOVER_PATTERN.test(digits)) {
    return 'discover';
  }
  if (MASTERCARD_PATTERN.test(digits)) {
    return 'mastercard';
  }
  if (digits.startsWith('4')) {
    return 'visa';
  }

  return 'unknown';
}

export function getCardBrandTheme(brand: RssCardBrand): RssCardBrandTheme {
  return RSS_CARD_BRAND_THEMES[brand];
}

export function formatCardNumber(rawNumber: string, explicitBrand?: RssCardBrand): string {
  const digits = stripNonDigits(rawNumber);
  const brand = explicitBrand ?? detectCardBrand(digits);
  const theme = getCardBrandTheme(brand);
  const limited = digits.slice(0, theme.maxLength);

  const parts: string[] = [];
  let cursor = 0;
  for (const groupSize of theme.groups) {
    if (cursor >= limited.length) {
      break;
    }
    parts.push(limited.slice(cursor, cursor + groupSize));
    cursor += groupSize;
  }

  return parts.join(' ');
}

export function formatCardDisplayMask(
  rawNumber: string,
  explicitBrand?: RssCardBrand,
  placeholderChar = '•',
): string {
  const digits = stripNonDigits(rawNumber);
  const brand = explicitBrand ?? detectCardBrand(digits);
  const theme = getCardBrandTheme(brand);
  const padded = digits.slice(0, theme.maxLength).padEnd(theme.maxLength, placeholderChar);

  const parts: string[] = [];
  let cursor = 0;
  for (const groupSize of theme.groups) {
    parts.push(padded.slice(cursor, cursor + groupSize));
    cursor += groupSize;
  }

  return parts.join(' ');
}

export function formatCardExpiry(rawExpiry: string): string {
  const digits = stripNonDigits(rawExpiry).slice(0, 4);
  if (!digits) {
    return '';
  }

  if (digits.length === 1) {
    const first = Number(digits[0]);
    return first > 1 ? `0${digits[0]}/` : digits;
  }

  const month = Number(digits.slice(0, 2));
  const clampedMonth =
    month === 0 ? '01' : month > 12 ? '12' : digits.slice(0, 2);

  if (digits.length === 2) {
    return rawExpiry.endsWith('/') ? `${clampedMonth}/` : clampedMonth;
  }

  return `${clampedMonth}/${digits.slice(2, 4)}`;
}

export function formatCardCvv(rawCvv: string, brand: RssCardBrand = 'unknown'): string {
  const maxLen = getCardBrandTheme(brand).cvvLength;
  return stripNonDigits(rawCvv).slice(0, maxLen);
}

export function isValidLuhn(cardNumber: string): boolean {
  const digits = stripNonDigits(cardNumber);
  if (digits.length < 12) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function isValidExpiry(
  expiry: string,
  referenceDate: Date = new Date(),
): 'valid' | 'invalid' | 'expired' {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) {
    return 'invalid';
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return 'invalid';
  }

  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'expired';
  }

  return 'valid';
}

export function validateCreditCard(
  value: Partial<RssCreditCardValue>,
  referenceDate: Date = new Date(),
): RssCreditCardValidation {
  const digits = stripNonDigits(value.number ?? '');
  const brand = detectCardBrand(digits);
  const theme = getCardBrandTheme(brand);
  const holder = (value.holderName ?? '').trim();
  const expiry = (value.expiry ?? '').trim();
  const cvvDigits = stripNonDigits(value.cvv ?? '');

  let numberError: RssCreditCardErrors['number'];
  if (!digits) {
    numberError = 'required';
  } else if (digits.length < theme.maxLength) {
    numberError = 'incomplete';
  } else if (!isValidLuhn(digits)) {
    numberError = 'invalid';
  }

  let holderError: RssCreditCardErrors['holderName'];
  if (!holder) {
    holderError = 'required';
  } else if (holder.length < 3) {
    holderError = 'too-short';
  }

  let expiryError: RssCreditCardErrors['expiry'];
  if (!expiry) {
    expiryError = 'required';
  } else {
    const expiryStatus = isValidExpiry(expiry, referenceDate);
    if (expiryStatus !== 'valid') {
      expiryError = expiryStatus;
    }
  }

  let cvvError: RssCreditCardErrors['cvv'];
  if (!cvvDigits) {
    cvvError = 'required';
  } else if (cvvDigits.length < theme.cvvLength) {
    cvvError = 'incomplete';
  }

  const errors: RssCreditCardErrors = {
    ...(numberError ? { number: numberError } : {}),
    ...(holderError ? { holderName: holderError } : {}),
    ...(expiryError ? { expiry: expiryError } : {}),
    ...(cvvError ? { cvv: cvvError } : {}),
  };

  return {
    valid: Object.keys(errors).length === 0,
    brand,
    errors,
  };
}
