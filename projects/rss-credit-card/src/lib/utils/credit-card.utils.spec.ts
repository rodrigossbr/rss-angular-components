import { describe, expect, it } from 'vitest';
import {
  RssCreditCardUtils,
  detectCardBrand,
  formatCardCvv,
  formatCardDisplayMask,
  formatCardExpiry,
  formatCardNumber,
  getCardBrandTheme,
  isValidExpiry,
  isValidLuhn,
  stripNonDigits,
  validateCreditCard,
} from './credit-card.utils';

describe('credit-card.utils', () => {
  it('should strip non-digits and detect all supported card brands accurately', () => {
    expect(stripNonDigits('4532-0151-1283-0366')).toBe('4532015112830366');
    expect(detectCardBrand('')).toBe('unknown');
    expect(detectCardBrand('9999')).toBe('unknown');

    expect(detectCardBrand('4532 0151 1283 0366')).toBe('visa');
    expect(detectCardBrand('5425 2334 3010 9903')).toBe('mastercard');
    expect(detectCardBrand('2221 0000 0000 0000')).toBe('mastercard');
    expect(detectCardBrand('3782 822463 10005')).toBe('amex');
    expect(detectCardBrand('6362 9700 0000 0003')).toBe('elo');
    expect(detectCardBrand('4011 7800 0000 0000')).toBe('elo');
    expect(detectCardBrand('5067 0000 0000 0009')).toBe('elo');
    expect(detectCardBrand('6500 5700 0000 0004')).toBe('elo');
    expect(detectCardBrand('6062 8200 0000 0003')).toBe('hipercard');
    expect(detectCardBrand('3841 0000 0000 0000')).toBe('hipercard');
    expect(detectCardBrand('6370 9500 0000 0000')).toBe('hipercard');
    expect(detectCardBrand('6011 1111 1111 1117')).toBe('discover');
    expect(detectCardBrand('3056 930902 5904')).toBe('diners');
    expect(detectCardBrand('3530 1113 3330 0000')).toBe('jcb');
  });

  it('should format numbers, masks, expiry dates, and CVV according to brand rules', () => {
    expect(formatCardNumber('4532015112830366999')).toBe('4532 0151 1283 0366');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
    expect(formatCardNumber('30569309025904')).toBe('3056 930902 5904');
    expect(formatCardNumber('3600000000000004')).toBe('3600 0000 0000 0004');
    expect(formatCardNumber('')).toBe('');

    expect(formatCardDisplayMask('4532')).toBe('4532 •••• •••• ••••');
    expect(formatCardDisplayMask('378282', 'amex')).toBe('3782 82•••• •••••');
    expect(formatCardDisplayMask('3056', 'diners')).toBe('3056 •••••• ••••');
    expect(formatCardDisplayMask('360000000000000', 'diners')).toBe('3600 0000 0000 000•');

    expect(formatCardExpiry('')).toBe('');
    expect(formatCardExpiry('1')).toBe('1');
    expect(formatCardExpiry('4')).toBe('04/');
    expect(formatCardExpiry('00')).toBe('01');
    expect(formatCardExpiry('19')).toBe('12');
    expect(formatCardExpiry('08/')).toBe('08/');
    expect(formatCardExpiry('0829')).toBe('08/29');

    expect(formatCardCvv('12345', 'visa')).toBe('123');
    expect(formatCardCvv('12345', 'amex')).toBe('1234');
    expect(getCardBrandTheme('amex').cvvLength).toBe(4);
  });

  it('should validate Luhn checksum, expiry dates, and complete card payloads', () => {
    expect(isValidLuhn('123')).toBe(false);
    expect(isValidLuhn('4532 0151 1283 0366')).toBe(true);
    expect(isValidLuhn('4532 0151 1283 0367')).toBe(false);

    const refDate = new Date(2026, 5, 15); // June 2026
    expect(isValidExpiry('bad', refDate)).toBe('invalid');
    expect(isValidExpiry('00/29', refDate)).toBe('invalid');
    expect(isValidExpiry('13/29', refDate)).toBe('invalid');
    expect(isValidExpiry('05/26', refDate)).toBe('expired');
    expect(isValidExpiry('12/25', refDate)).toBe('expired');
    expect(isValidExpiry('06/26', refDate)).toBe('valid');
    expect(isValidExpiry('12/30', refDate)).toBe('valid');

    const empty = validateCreditCard({}, refDate);
    expect(empty.valid).toBe(false);
    expect(empty.errors).toEqual({
      number: 'required',
      holderName: 'required',
      expiry: 'required',
      cvv: 'required',
    });

    const partial = validateCreditCard(
      { number: '4532 01', holderName: 'Al', expiry: '05/26', cvv: '12' },
      refDate,
    );
    expect(partial.valid).toBe(false);
    expect(partial.errors).toEqual({
      number: 'incomplete',
      holderName: 'too-short',
      expiry: 'expired',
      cvv: 'incomplete',
    });

    const badLuhn = validateCreditCard(
      {
        number: '4532 0151 1283 0367',
        holderName: 'Rodrigo Santos',
        expiry: '12/30',
        cvv: '123',
      },
      refDate,
    );
    expect(badLuhn.valid).toBe(false);
    expect(badLuhn.errors.number).toBe('invalid');

    const ok = RssCreditCardUtils.validateCreditCard(
      {
        number: '4532 0151 1283 0366',
        holderName: 'Rodrigo Santos',
        expiry: '12/30',
        cvv: '123',
      },
      refDate,
    );
    expect(ok.valid).toBe(true);
    expect(ok.brand).toBe('visa');
    expect(ok.errors).toEqual({});
    expect(RssCreditCardUtils.isValidLuhn('4532 0151 1283 0366')).toBe(true);

    // Elo & 16-digit Diners Club (e.g. Elo Diners Club) validate cleanly
    const eloOk = RssCreditCardUtils.validateCreditCard(
      { number: '6362 9700 0000 0003', holderName: 'Carlos Pereira', expiry: '12/30', cvv: '504' },
      refDate,
    );
    expect(eloOk.valid).toBe(true);
    expect(eloOk.brand).toBe('elo');

    const diners16Ok = RssCreditCardUtils.validateCreditCard(
      { number: '3600 0000 0000 0008', holderName: 'Ana Silva', expiry: '12/30', cvv: '123' },
      refDate,
    );
    expect(diners16Ok.valid).toBe(true);
    expect(diners16Ok.brand).toBe('diners');
  });
});
