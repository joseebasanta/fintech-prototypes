# 005 — Shorten the yield roll in the sheet

- **Status**: TODO
- **Commit**: c147ceb
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 2 files, about 10 lines

## Problem

In the Add Money sheet, tapping an amount changes the big figure at once, but the green line under it ("+$2.00 / year with this deposit") rolls for about 1,190ms. People tap several amounts in a row to compare them, so the line is often still moving when they tap again. UI feedback like this should end within 300ms.

```tsx
// savings-app/src/AddMoneySheet.tsx:85 (current)
              <p className="add-yield" data-node-id="5909:23723">+<RollingMoney cents={yearlyYieldCents(cents)} typed={custom} /> / year with this deposit</p>
```

The long roll is shared with the Home balance, where it is right: a deposit is rare and the roll is its main event.

```tsx
// savings-app/src/RollingNumber.tsx:8-9 (current)
export const roll = { duration: 1170, easing: linear };
export const fade = { duration: 600, easing: 'ease-out' };
```

## Target

A third timing, `quick`: 250ms with the strong ease-out, used only by the yield line. Typing a custom amount keeps its existing `typed` timing.

```tsx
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
```

```tsx
              <p className="add-yield" data-node-id="5909:23723">+<RollingMoney cents={yearlyYieldCents(cents)} typed={custom} short /> / year with this deposit</p>
```

## Repo conventions to follow

- Number timings live at the top of `RollingNumber.tsx` with a comment on when to use each; put `quick` right after `typed`.
- This file writes the ease-out token out as `cubic-bezier(0.23, 1, 0.32, 1)`, because NumberFlow takes it from JavaScript.

## Steps

1. In `savings-app/src/RollingNumber.tsx`, add the `quick` constant and its comment after `typed`.
2. Add `short = false` to the props of `RollingNumber` and `short?: boolean` to its type, and add the `short ?` branch to `timing`, as in Target. `instant` still wins over `short`.
3. Add `short` to `RollingMoney` in the same way and pass it on.
4. In `savings-app/src/AddMoneySheet.tsx`, add `short` to the `RollingMoney` in the `add-yield` line.

## Boundaries

- Do NOT change `roll`, `fade` or `typed`.
- Do NOT pass `short` on the Home screen: the balance and its yearly line keep the long roll.
- Do NOT add dependencies.
- Do NOT change colours, sizes, positions or wording.
- Do NOT commit, push or open a pull request unless asked.
- If the code doesn't match the "current" excerpts (it changed since the commit above), STOP and report instead of improvising.

## Verification

- **Mechanical** (from `savings-app/`; run `npm ci` first if `node_modules/` is missing):
  - `npm run typecheck` ends with no errors.
  - `npm run build` ends with `✓ built`.
- **Feel check**: run `npm run dev` and open `http://127.0.0.1:5175/?embed=1` in Chrome with the device toolbar on, set to 375 × 812 and touch, then:
  - Tap $10, $20, $50 and $100 in quick succession: the green line has settled before each next tap and never looks stuck.
  - Tap two amounts as fast as you can: it turns towards the new value without a jump.
  - Choose Custom and type: the line answers each key as before.
  - Press Continue: the big balance still rolls slowly.
- **Done when**: the yield line stops moving about 250ms after a tap on an amount, and the Home balance still takes about 1.2s.
