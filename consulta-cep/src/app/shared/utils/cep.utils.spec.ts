import { isCepValid, normalizeCep } from './cep.utils';

describe('CEP utilities', () => {
  describe('normalizeCep', () => {
    it('keeps only numeric characters', () => {
      expect(normalizeCep('12.345-678')).toBe('12345678');
      expect(normalizeCep('abc12345678')).toBe('12345678');
      expect(normalizeCep('12345')).toBe('12345');
    });
  });

  describe('isCepValid', () => {
    it('returns true only when the normalized CEP has eight digits', () => {
      expect(isCepValid('12.345-678')).toBe(true);
      expect(isCepValid('abc12345678')).toBe(true);
      expect(isCepValid('12345')).toBe(false);
      expect(isCepValid('123456789')).toBe(false);
    });
  });
});
