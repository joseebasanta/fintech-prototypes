import NumberFlow, { NumberFlowGroup } from '@number-flow/react';

// Computed numbers (balance, yearly earnings, deposit yield) roll to their new value (NumberFlow). The roll
// follows a critically damped spring (response 0.9s, no bounce) baked into linear(), so digits
// glide in and settle softly over ~1.2s; a new tap blends into the running roll instead of
// restarting it. NumberFlow skips the motion under prefers-reduced-motion.
const linear = 'linear(0.000, 0.046, 0.149, 0.272, 0.395, 0.507, 0.605, 0.688, 0.755, 0.810, 0.854, 0.888, 0.914, 0.935, 0.951, 0.963, 0.972, 0.979, 0.984, 0.988, 0.991, 0.994, 0.995, 0.996, 1)';
export const roll = { duration: 1170, easing: linear };
export const fade = { duration: 600, easing: 'ease-out' };

// The amount being typed answers every keypress, so it doesn't roll: changed digits swap in
// place, new digits fade in quickly and the symbol and point slide to their new places.
const typed = {
  spin: { duration: 1, easing: 'linear' },
  opacity: { duration: 160, easing: 'ease-out' },
  transform: { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
};

// The yield under the amount answers a tap on a tile, often several in a row to compare: a short roll, over before
// the next tap.
const quick = {
  roll: { duration: 250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
  opacity: { duration: 160, easing: 'ease-out' },
};

// The digits are hidden from screen readers, which would read them one by one;
// a visually hidden copy carries the value as plain text.
export function RollingNumber({ value, prefix = '', decimals = 2, instant = false, short = false }: { value: number; prefix?: string; decimals?: number; instant?: boolean; short?: boolean }) {
  const format = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
  const timing = instant
    ? { transformTiming: typed.transform, spinTiming: typed.spin, opacityTiming: typed.opacity }
    : short ? { transformTiming: quick.roll, spinTiming: quick.roll, opacityTiming: quick.opacity }
    : { transformTiming: roll, spinTiming: roll, opacityTiming: fade };
  return <><span className="sr-only">{prefix}{value.toLocaleString('en-US', format)}</span><NumberFlow aria-hidden="true" value={value} prefix={prefix} locales="en-US" format={format} {...timing} willChange /></>;
}
export const RollingMoney = ({ cents, typed = false, short = false }: { cents: number; typed?: boolean; short?: boolean }) => <RollingNumber prefix="$" value={cents / 100} instant={typed} short={short} />;
// Numbers that change from the same tap move as one group, so their widths settle together.
export { NumberFlowGroup as RollingGroup };
