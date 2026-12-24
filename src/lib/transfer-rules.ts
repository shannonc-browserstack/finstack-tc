// Business rules for money movement (v2: instant transfers and daily limit).

/** Maximum a customer can send or transfer in one day, in USD. */
export const DAILY_LIMIT = 5000;

/** Instant transfers cost 1.5% of the amount, at least $0.25 and at most $15.00. */
export const INSTANT_FEE_RATE = 0.015;
export const INSTANT_FEE_MIN = 0.25;
export const INSTANT_FEE_MAX = 15;

export type TransferSpeed = 'standard' | 'instant';

export function feeFor(amount: number, speed: TransferSpeed): number {
  if (speed === 'standard' || !(amount > 0)) return 0;
  const fee = Math.min(Math.max(amount * INSTANT_FEE_RATE, INSTANT_FEE_MIN), INSTANT_FEE_MAX);
  return Math.round(fee * 100) / 100;
}

export function exceedsDailyLimit(amount: number): boolean {
  return amount > DAILY_LIMIT;
}

export function formatUSD(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
