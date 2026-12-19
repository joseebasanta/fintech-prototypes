import { conversionPricing, defaultTarget } from './data';
import type { SourceAsset, Token } from './data';
import type { Asset } from './ui';

// What the user has chosen on Convert. It lives in App so Confirmation can read it and
// coming back from Confirmation keeps the form; going home starts a new one.
export type ConvertDraft = { source: SourceAsset | null; target: Token; amount: string };
export const emptyDraft: ConvertDraft = { source: null, target: defaultTarget, amount: '' };

export const money = (symbol: string, cents: number) => `${symbol}${Math.floor(cents / 100).toLocaleString('en-US')}.${String(cents % 100).padStart(2, '0')}`;
export const currencyOf = (asset: SourceAsset | null) => asset?.balance.match(/^[^\d]+/)?.[0] ?? '$';

// Fee and total come off the source amount; the target receives total × rate. All in whole cents.
export function quote(cents: number, source: SourceAsset | null, target: Token) {
  const { feeRate, feeParts, usdPrice } = conversionPricing;
  const rate = source ? usdPrice[source.ticker] / usdPrice[target.ticker] : null;
  const fee = Math.round(cents * feeRate);
  const total = cents - fee;
  // Each part is its share of the fee line; the last takes what is left, so odd cents still add up.
  let left = fee;
  const parts = feeParts.map((part, index) => {
    const share = index === feeParts.length - 1 ? left : Math.round(fee * part.share);
    left -= share;
    return { label: part.label, cents: share };
  });
  const partsTotal = parts.reduce((sum, part) => sum + part.cents, 0);
  return { rate, fee, total, parts, partsTotal, received: rate === null ? null : Math.round(total * rate) };
}

// Token art by ticker: the Figma icons where the frames have them, the 40px list icons otherwise.
export const tokenArt: Record<string, { small: Asset; large: Asset; activity: Asset }> = {
  USDC: { small: 'smallUsdc', large: 'usdc', activity: 'activityUsdc' },
  USDT: { small: 'smallUsdt', large: 'usdt', activity: 'activityUsdt' },
  PYUSD: { small: 'pyusd40', large: 'pyusd40', activity: 'pyusd40' },
  EURC: { small: 'eurc40', large: 'eurc40', activity: 'eurc40' },
  DAI: { small: 'dai40', large: 'dai40', activity: 'dai40' },
};

// A confirmed conversion, shown at the top of the home Activity card. Prototype only:
// it lives in memory and balances are not touched.
export type ConversionRecord = { id: number; from: string; to: string; paid: number; received: number; at: Date };
export const activityTime = (at: Date) => `Today, ${at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
