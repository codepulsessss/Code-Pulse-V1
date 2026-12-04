import {
  calculateDiscount,
  calculateOrderTotals,
  calculateShipping,
  calculateTax,
} from '../src/services/pricing.service';
import type { OrderItem } from '../src/types';

const items: OrderItem[] = [
  { productId: 'a', quantity: 2, unitPriceCents: 1500 },
  { productId: 'b', quantity: 1, unitPriceCents: 2500 },
];

describe('pricing.service', () => {
  it('applies a percentage coupon on a 0-100 scale', () => {
    expect(calculateDiscount(10_000, 15)).toBe(1500);
  });

  it('caps coupons at the configured maximum', () => {
    expect(calculateDiscount(10_000, 90)).toBe(5000);
  });

  it('charges tax on the discounted subtotal', () => {
    expect(calculateTax(10_000)).toBe(1800);
  });

  it('waives shipping above the free shipping threshold', () => {
    expect(calculateShipping(5000)).toBe(0);
    expect(calculateShipping(4999)).toBe(499);
  });

  it('computes full order totals', () => {
    const totals = calculateOrderTotals(items, 10);
    expect(totals.subtotalCents).toBe(5500);
    expect(totals.discountCents).toBe(550);
    expect(totals.totalCents).toBe(totals.subtotalCents - totals.discountCents + totals.taxCents + totals.shippingCents);
  });
});
