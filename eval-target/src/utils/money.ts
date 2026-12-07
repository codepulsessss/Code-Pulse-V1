/**
 * All monetary values in this service are integer cents.
 */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function formatCents(cents: number, currency = 'USD'): string {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, '0');
  return `${sign}${whole}.${fraction} ${currency}`;
}

export function addCents(...values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0);
}

/**
 * Returns `percent` percent of `cents`, where percent is expressed on a
 * 0-100 scale (for example 15 means 15%).
 */
export function percentageOf(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}
