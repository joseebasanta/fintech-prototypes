import NumberFlow, { NumberFlowGroup } from '@number-flow/react';

// Digits roll to their new value (NumberFlow). The roll follows a critically damped spring
// (response 0.65s, no bounce) baked into linear(), so digits glide in and settle softly; a new
// tap blends into the running roll instead of restarting it. NumberFlow skips the motion
// under prefers-reduced-motion.
const roll = { duration: 845, easing: 'linear(0.000, 0.046, 0.149, 0.272, 0.395, 0.507, 0.605, 0.688, 0.755, 0.810, 0.854, 0.888, 0.914, 0.935, 0.951, 0.963, 0.972, 0.979, 0.984, 0.988, 0.991, 0.994, 0.995, 0.996, 1)' };
const fade = { duration: 450, easing: 'ease-out' };

// The rolling digits are hidden from screen readers, which would read them one by one;
// a visually hidden copy carries the value as plain text.
export function RollingNumber({ value, prefix = '', decimals = 2 }: { value: number; prefix?: string; decimals?: number }) {
  const format = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
  return <><span className="sr-only">{prefix}{value.toLocaleString('en-US', format)}</span><NumberFlow aria-hidden="true" value={value} prefix={prefix} locales="en-US" format={format} transformTiming={roll} spinTiming={roll} opacityTiming={fade} willChange /></>;
}
export const RollingMoney = ({ symbol, cents }: { symbol: string; cents: number }) => <RollingNumber prefix={symbol} value={cents / 100} />;
// Numbers that change from the same tap move as one group, so their widths settle together.
export { NumberFlowGroup as RollingGroup };
