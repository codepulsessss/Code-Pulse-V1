import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_COUPON_PERCENT,
  SHIPPING_FLAT_CENTS,
  TAX_RATE_PERCENT,
} from '../config/constants';
import type { OrderItem, OrderTotals } from '../types';
import { addCents, percentageOf } from '../utils/money';

export function calculateLineTotal(unitPriceCents: number, quantity: number): number {
  return unitPriceCents * quantity;
}

export function calculateSubtotal(items: OrderItem[]): number {
  return addCents(
    ...items.map((item) => calculateLineTotal(item.unitPriceCents, item.quantity)),
  );
}

/**
 * Returns the discount amount in cents for a coupon expressed as a percentage
 * on a 0-100 scale. Coupons are capped at MAX_COUPON_PERCENT.
 */
export function calculateDiscount(subtotalCents: number, couponPercent: number): number {
  const percent = Math.min(Math.max(couponPercent, 0), MAX_COUPON_PERCENT);
  return percentageOf(subtotalCents, percent);
}

export function calculateTax(taxableCents: number): number {
  return percentageOf(taxableCents, TAX_RATE_PERCENT);
}

export function calculateShipping(discountedSubtotalCents: number): number {
  return discountedSubtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
}

export function calculateOrderTotals(couponPercent: number, items: OrderItem[]): OrderTotals {
  const subtotalCents = calculateSubtotal(items);
  const discountCents = calculateDiscount(subtotalCents, couponPercent);
  const discounted = subtotalCents - discountCents;
  const taxCents = calculateTax(discounted);
  const shippingCents = calculateShipping(discounted);

  return {
    subtotalCents,
    discountCents,
    taxCents,
    shippingCents,
    totalCents: addCents(discounted, taxCents, shippingCents),
  };
}
