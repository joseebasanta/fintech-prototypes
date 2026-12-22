# 006 — Keep the caret solid while typing

- **Status**: TODO
- **Commit**: c147ceb
- **Severity**: LOW
- **Category**: Polish
- **Estimated scope**: 1 file, 1 attribute

## Problem

When the user types a custom amount, the caret blinks on its own clock and often vanishes in the middle of typing. With a key every 300ms it was hidden in 46 of 76 frames. On iOS it stays solid while you type and blinks once you pause.

```tsx
// savings-app/src/AddMoneySheet.tsx:82 (current)
                  ? <button type="button" className="add-amount" data-empty={!digits || undefined} style={{ fontSize: size }} aria-label={`Amount ${label}. ${keypad ? 'Done editing' : 'Edit amount'}`} onClick={() => setKeypad(value => !value)} data-base-ui-swipe-ignore="">{label}{keypad ? <span className="add-caret" aria-hidden="true" /> : null}</button>
```

```css
/* savings-app/src/styles.css:170-171 (current) */
.add-caret { width: 3px; height: .8em; margin-left: 4px; border-radius: 2px; background: var(--ink); animation: caret 1s steps(1) infinite; }
@keyframes caret { 50% { opacity: 0; } }
```

## Target

The caret restarts its blink whenever the digits change. The animation starts with half a second visible, so steady typing keeps it solid. A React `key` restarts it by mounting a new element.

```tsx
                  ? <button type="button" className="add-amount" data-empty={!digits || undefined} style={{ fontSize: size }} aria-label={`Amount ${label}. ${keypad ? 'Done editing' : 'Edit amount'}`} onClick={() => setKeypad(value => !value)} data-base-ui-swipe-ignore="">{label}{keypad ? <span key={digits} className="add-caret" aria-hidden="true" /> : null}</button>
```

## Repo conventions to follow

- `digits` is the existing state with what has been typed. Restarting keyframes is normally a fault; here the restart is the point.

## Steps

1. In `savings-app/src/AddMoneySheet.tsx`, change `<span className="add-caret" aria-hidden="true" />` to `<span key={digits} className="add-caret" aria-hidden="true" />`.

## Boundaries

- Do NOT change the `caret` keyframes or `.add-caret` in `styles.css`.
- Do NOT add dependencies.
- Do NOT change colours, sizes, positions or wording.
- Do NOT commit, push or open a pull request unless asked.
- If the code doesn't match the "current" excerpts (it changed since the commit above), STOP and report instead of improvising.

## Verification

- **Mechanical** (from `savings-app/`; run `npm ci` first if `node_modules/` is missing):
  - `npm run typecheck` ends with no errors.
  - `npm run build` ends with `✓ built`.
- **Feel check**: run `npm run dev` and open `http://127.0.0.1:5175/?embed=1` in Chrome with the device toolbar on, set to 375 × 812 and touch, then:
  - Choose Custom and type steadily: the caret never disappears.
  - Stop: it starts blinking after about half a second.
  - Delete digits: it stays solid then too.
  - With `prefers-reduced-motion` set to `reduce`, it doesn't blink at all, as before.
- **Done when**: typing a key every 300ms never hides the caret, and it blinks again after a pause.
