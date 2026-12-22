import { apy } from './data';

// Yearly interest on an amount at the account's APY, in cents.
export const yearlyYieldCents = (cents: number) => Math.round(cents * apy);

const usd = (cents: number, decimals: number) =>
  (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: decimals, maximumFractionDigits: decimals });
// "$5" for whole presets (as the tiles read), "$12.50" for anything with cents.
export const formatAmount = (cents: number) => usd(cents, cents % 100 === 0 ? 0 : 2);
export const formatCents = (cents: number) => usd(cents, 2);
