# 001 — Show the projection rows as plain text

- **Status**: DONE
- **Commit**: c147ceb
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 1 file, about 5 lines

## Problem

The "Future projection" card has a chart with a handle the user drags to pick a year. The two rows under the chart show their amounts with NumberFlow, an animated number component. The comment above them says they "change without rolling", but `typed` only shortens the animation: each year the handle passes starts it again, and each start measures the layout and restyles every digit. A normal drag passes many years a second, so this work lands on the frames where the handle must follow the finger.

```tsx
// savings-app/src/GrowthProjection.tsx:112-122 (current)
    {/* The rows repeat what the balance and the badge already show moving, so they change without rolling. */}
    <dl className="projection-rows">
      <div className="projection-row">
        <dt><AssetImage name="balance" width={20} /><span>Current balance</span></dt>
        <dd><RollingMoney cents={balanceCents} typed /></dd>
      </div>
      <div className="projection-row">
        <dt><AssetImage name="interest" width={20} /><span>Interest earned<small>Rate at {(apy * 100).toFixed(2)}%</small></span></dt>
        <dd>+ <RollingMoney cents={projected - balanceCents} typed /></dd>
      </div>
    </dl>
```

Measured in Chromium with the processor slowed 4×, same drag each time: 29 to 53 of 133 frames took over 20ms, with about 1,100ms spent on styles. With plain text: 0 late frames of about 100, and about 50ms on styles.

## Target

Both amounts are plain text from `formatCents`, which is already imported in this file. They look the same and change at once.

```tsx
    {/* The rows repeat what the balance and the badge already show moving, so they change without rolling. Plain text: animated
        digits here restart at every year of a drag, which costs frames on a phone. */}
    <dl className="projection-rows">
      <div className="projection-row">
        <dt><AssetImage name="balance" width={20} /><span>Current balance</span></dt>
        <dd>{formatCents(balanceCents)}</dd>
      </div>
      <div className="projection-row">
        <dt><AssetImage name="interest" width={20} /><span>Interest earned<small>Rate at {(apy * 100).toFixed(2)}%</small></span></dt>
        <dd>+ {formatCents(projected - balanceCents)}</dd>
      </div>
    </dl>
```

## Repo conventions to follow

- The badge over the handle already does this for the same reason; imitate it:

```tsx
// savings-app/src/GrowthProjection.tsx:108-109 (current)
      {/* Plain text: rolling digits inside a moving badge drift. After a deposit it counts up with the curve. */}
      <p ref={badge} className="projection-badge">{formatCents(valueAt(Math.round(shown), years))}</p>
```
- Even digit widths already come from `font-variant-numeric: tabular-nums` on `.projection-row dd` in `styles.css`; nothing to add.

## Steps

1. In `savings-app/src/GrowthProjection.tsx`, replace `<dd><RollingMoney cents={balanceCents} typed /></dd>` with `<dd>{formatCents(balanceCents)}</dd>`.
2. Replace `<dd>+ <RollingMoney cents={projected - balanceCents} typed /></dd>` with `<dd>+ {formatCents(projected - balanceCents)}</dd>`.
3. Extend the comment above the `<dl>` as shown in Target.
4. Delete the import that is now unused: `import { RollingMoney } from './RollingNumber';`.

## Boundaries

- Do NOT touch `useYearSlider.ts`, `useTween`, the badge or `RollingNumber.tsx`; the balance and the sheet still use `RollingMoney`.
- Do NOT add dependencies.
- Do NOT change colours, sizes, positions or wording.
- Do NOT commit, push or open a pull request unless asked.
- If the code doesn't match the "current" excerpts (it changed since the commit above), STOP and report instead of improvising.

## Verification

- **Mechanical** (from `savings-app/`; run `npm ci` first if `node_modules/` is missing):
  - `npm run typecheck` ends with no errors.
  - `npm run build` ends with `✓ built`.
- **Feel check**: run `npm run dev` and open `http://127.0.0.1:5175/?embed=1` in Chrome with the device toolbar on, set to 375 × 812 and touch, then:
  - Close the sheet and drag the handle end to end, fast. "Interest earned" follows the year with no fade or slide of its digits.
  - The two rows sit exactly where they did, and they add up to the badge.
  - In the Performance panel, set CPU to 4× slowdown and record a fast drag: no run of long frames.
  - Add $5 and press Continue: the big balance still rolls; the rows just change.
- **Done when**: `GrowthProjection.tsx` no longer imports `RollingMoney`, and a drag at 4× slowdown shows at most an occasional frame over 20ms.
