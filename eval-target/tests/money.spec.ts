import { addCents, formatCents, percentageOf, toCents } from '../src/utils/money';

describe('money', () => {
  it('converts decimal amounts to cents', () => {
    expect(toCents(12.34)).toBe(1234);
  });

  it('formats cents with a currency code', () => {
    expect(formatCents(1999)).toBe('19.99 USD');
    expect(formatCents(-5)).toBe('-0.05 USD');
  });

  it('adds several values', () => {
    expect(addCents(100, 250, 50)).toBe(400);
  });

  it('computes percentages on a 0-100 scale', () => {
    expect(percentageOf(2000, 25)).toBe(500);
  });
});
