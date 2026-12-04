import { isValidEmail, requirePassword, requirePositiveInt } from '../src/utils/validation';

describe('validation', () => {
  it('accepts well formed emails', () => {
    expect(isValidEmail('person@example.com')).toBe(true);
  });

  it('rejects malformed emails', () => {
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail(42)).toBe(false);
  });

  it('requires positive integers', () => {
    expect(requirePositiveInt('4', 'quantity')).toBe(4);
    expect(() => requirePositiveInt(0, 'quantity')).toThrow();
    expect(() => requirePositiveInt(1.5, 'quantity')).toThrow();
  });

  it('enforces the minimum password length', () => {
    expect(() => requirePassword('short')).toThrow();
    expect(requirePassword('long-enough-password')).toBe('long-enough-password');
  });
});
