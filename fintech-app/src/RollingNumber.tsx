import NumberFlow, { NumberFlowGroup } from '@number-flow/react';

// Digits roll to their new value (NumberFlow). Typing on the numpad happens many times per
// conversion, so the roll stays short and uses the app's ease-out; a new tap retargets it
// mid-roll. NumberFlow skips the motion under prefers-reduced-motion.
const roll = { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' };
const fade = { duration: 200, easing: 'ease-out' };

// The rolling digits are hidden from screen readers, which would read them one by one;
// a visually hidden copy carries the value as plain text.
export function RollingNumber({ value, prefix = '', decimals = 2 }: { value: number; prefix?: string; decimals?: number }) {
  const format = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
  return <><span className="sr-only">{prefix}{value.toLocaleString('en-US', format)}</span><NumberFlow aria-hidden="true" value={value} prefix={prefix} locales="en-US" format={format} transformTiming={roll} spinTiming={roll} opacityTiming={fade} /></>;
}
export const RollingMoney = ({ symbol, cents }: { symbol: string; cents: number }) => <RollingNumber prefix={symbol} value={cents / 100} />;
// Numbers that change from the same tap move as one group, so their widths settle together.
export { NumberFlowGroup as RollingGroup };
