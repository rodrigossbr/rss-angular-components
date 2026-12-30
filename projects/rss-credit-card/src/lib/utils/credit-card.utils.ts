import {
  RSS_CARD_BRAND_THEMES,
  RssCardBrand,
  RssCardBrandTheme,
  RssCreditCardErrors,
  RssCreditCardValidation,
  RssCreditCardValue,
} from '../models/credit-card.models';

export class RssCreditCardUtils {
  private static readonly ELO_BIN_RANGES: readonly (readonly [number, number])[] = [
    [401178, 401179],
    [431274, 431274],
    [438935, 438935],
    [451416, 451416],
    [457393, 457393],
    [457631, 457632],
    [504175, 504175],
    [506699, 506778],
    [509000, 509999],
    [627780, 627780],
    [636297, 636297],
    [636368, 636369],
    [650031, 650033],
    [650035, 650051],
    [650057, 650081],
    [650405, 650439],
    [650485, 650538],
    [650541, 650598],
    [650700, 650718],
    [650720, 650727],
    [650901, 650978],
    [651652, 651679],
    [655000, 655019],
    [655021, 655058],
  ];

  private static readonly HIPERCARD_PATTERN =
    /^(606282|3841(00|40|60)|637095|637568|637599|637609|637612)/;
  private static readonly AMEX_PATTERN = /^3[47]/;
  private static readonly DINERS_PATTERN = /^3(?:0[0-5]|[689])/;
  private static readonly JCB_PATTERN = /^35(2[89]|[3-8]\d)/;
  private static readonly DISCOVER_PATTERN = /^(6011|65|64[4-9])/;
  private static readonly MASTERCARD_PATTERN =
    /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/;

  public static stripNonDigits(value: string): string {
    return value.replace(/\D/g, '');
  }

  public static detectCardBrand(cardNumber: string): RssCardBrand {
    const digits = RssCreditCardUtils.stripNonDigits(cardNumber);
    if (!digits) {
      return 'unknown';
    }

    // Check Brazilian Elo & Hipercard BIN ranges before broad Visa/Mastercard/Discover prefixes
    if (digits.length >= 6) {
      const bin6 = Number(digits.slice(0, 6));
      if (RssCreditCardUtils.ELO_BIN_RANGES.some(([min, max]) => bin6 >= min && bin6 <= max)) {
        return 'elo';
      }
    }
    if (RssCreditCardUtils.HIPERCARD_PATTERN.test(digits)) {
      return 'hipercard';
    }
    if (RssCreditCardUtils.AMEX_PATTERN.test(digits)) {
      return 'amex';
    }
    if (RssCreditCardUtils.DINERS_PATTERN.test(digits)) {
      return 'diners';
    }
    if (RssCreditCardUtils.JCB_PATTERN.test(digits)) {
      return 'jcb';
    }
    if (RssCreditCardUtils.DISCOVER_PATTERN.test(digits)) {
      return 'discover';
    }
    if (RssCreditCardUtils.MASTERCARD_PATTERN.test(digits)) {
      return 'mastercard';
    }
    if (digits.startsWith('4')) {
      return 'visa';
    }

    return 'unknown';
  }

  public static getCardBrandTheme(brand: RssCardBrand): RssCardBrandTheme {
    return RSS_CARD_BRAND_THEMES[brand];
  }

  public static formatCardNumber(rawNumber: string, explicitBrand?: RssCardBrand): string {
    const digits = RssCreditCardUtils.stripNonDigits(rawNumber);
    const brand = explicitBrand ?? RssCreditCardUtils.detectCardBrand(digits);
    const theme = RssCreditCardUtils.getCardBrandTheme(brand);
    const limited = digits.slice(0, theme.maxLength);
    const groups = RssCreditCardUtils.resolveGroups(brand, theme, limited.length);

    const parts: string[] = [];
    let cursor = 0;
    for (const groupSize of groups) {
      if (cursor >= limited.length) {
        break;
      }
      parts.push(limited.slice(cursor, cursor + groupSize));
      cursor += groupSize;
    }

    return parts.join(' ');
  }

  public static formatCardDisplayMask(
    rawNumber: string,
    explicitBrand?: RssCardBrand,
    placeholderChar = '•',
  ): string {
    const digits = RssCreditCardUtils.stripNonDigits(rawNumber);
    const brand = explicitBrand ?? RssCreditCardUtils.detectCardBrand(digits);
    const theme = RssCreditCardUtils.getCardBrandTheme(brand);
    const limited = digits.slice(0, theme.maxLength);
    const groups = RssCreditCardUtils.resolveGroups(brand, theme, limited.length);
    const displayLength = groups.reduce((acc, size) => acc + size, 0);
    const padded = limited.padEnd(displayLength, placeholderChar);

    const parts: string[] = [];
    let cursor = 0;
    for (const groupSize of groups) {
      parts.push(padded.slice(cursor, cursor + groupSize));
      cursor += groupSize;
    }

    return parts.join(' ');
  }

  public static formatCardExpiry(rawExpiry: string): string {
    const digits = RssCreditCardUtils.stripNonDigits(rawExpiry).slice(0, 4);
    if (!digits) {
      return '';
    }

    if (digits.length === 1) {
      const first = Number(digits[0]);
      return first > 1 ? `0${digits[0]}/` : digits;
    }

    const month = Number(digits.slice(0, 2));
    const clampedMonth = month === 0 ? '01' : month > 12 ? '12' : digits.slice(0, 2);

    if (digits.length === 2) {
      return rawExpiry.endsWith('/') ? `${clampedMonth}/` : clampedMonth;
    }

    return `${clampedMonth}/${digits.slice(2, 4)}`;
  }

  public static formatCardCvv(rawCvv: string, brand: RssCardBrand = 'unknown'): string {
    const maxLen = RssCreditCardUtils.getCardBrandTheme(brand).cvvLength;
    return RssCreditCardUtils.stripNonDigits(rawCvv).slice(0, maxLen);
  }

  public static isValidLuhn(cardNumber: string): boolean {
    const digits = RssCreditCardUtils.stripNonDigits(cardNumber);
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

  public static isValidExpiry(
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

  public static validateCreditCard(
    value: Partial<RssCreditCardValue>,
    referenceDate: Date = new Date(),
  ): RssCreditCardValidation {
    const digits = RssCreditCardUtils.stripNonDigits(value.number ?? '');
    const brand = RssCreditCardUtils.detectCardBrand(digits);
    const theme = RssCreditCardUtils.getCardBrandTheme(brand);
    const validLengths = theme.validLengths ?? [theme.maxLength];
    const holder = (value.holderName ?? '').trim();
    const expiry = (value.expiry ?? '').trim();
    const cvvDigits = RssCreditCardUtils.stripNonDigits(value.cvv ?? '');

    let numberError: RssCreditCardErrors['number'];
    if (!digits) {
      numberError = 'required';
    } else if (!validLengths.includes(digits.length)) {
      numberError = 'incomplete';
    } else if (!RssCreditCardUtils.isValidLuhn(digits)) {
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
      const expiryStatus = RssCreditCardUtils.isValidExpiry(expiry, referenceDate);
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

  private static resolveGroups(
    brand: RssCardBrand,
    theme: RssCardBrandTheme,
    digitCount: number,
  ): readonly number[] {
    if (brand === 'diners' && digitCount > 14) {
      return [4, 4, 4, 4];
    }
    return theme.groups;
  }
}

// Backward-compatible named exports preserved for @rssbr/credit-card v1.x consumers
export const stripNonDigits = (value: string): string =>
  RssCreditCardUtils.stripNonDigits(value);
export const detectCardBrand = (cardNumber: string): RssCardBrand =>
  RssCreditCardUtils.detectCardBrand(cardNumber);
export const getCardBrandTheme = (brand: RssCardBrand): RssCardBrandTheme =>
  RssCreditCardUtils.getCardBrandTheme(brand);
export const formatCardNumber = (rawNumber: string, explicitBrand?: RssCardBrand): string =>
  RssCreditCardUtils.formatCardNumber(rawNumber, explicitBrand);
export const formatCardDisplayMask = (
  rawNumber: string,
  explicitBrand?: RssCardBrand,
  placeholderChar = '•',
): string => RssCreditCardUtils.formatCardDisplayMask(rawNumber, explicitBrand, placeholderChar);
export const formatCardExpiry = (rawExpiry: string): string =>
  RssCreditCardUtils.formatCardExpiry(rawExpiry);
export const formatCardCvv = (rawCvv: string, brand: RssCardBrand = 'unknown'): string =>
  RssCreditCardUtils.formatCardCvv(rawCvv, brand);
export const isValidLuhn = (cardNumber: string): boolean =>
  RssCreditCardUtils.isValidLuhn(cardNumber);
export const isValidExpiry = (
  expiry: string,
  referenceDate: Date = new Date(),
): 'valid' | 'invalid' | 'expired' => RssCreditCardUtils.isValidExpiry(expiry, referenceDate);
export const validateCreditCard = (
  value: Partial<RssCreditCardValue>,
  referenceDate: Date = new Date(),
): RssCreditCardValidation => RssCreditCardUtils.validateCreditCard(value, referenceDate);
