# 003 — Darken number pad keys the moment they are touched

- **Status**: TODO
- **Commit**: c147ceb
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 2 files, about 8 lines

## Problem

The number pad types a digit as the finger lands, but its keys darken through `:active`. On touch the browser applies `:active` late. In Chromium's touch emulation the key turned grey 65ms after a 30ms tap began and 163ms after a 120ms tap began, each time after the finger had left. The digit and its key look unrelated, and fast typing seems to lag.

```tsx
// savings-app/src/Numpad.tsx:8-11 (current)
  const press = (action: () => void) => ({
    onPointerDown: (event: PointerEvent) => { event.preventDefault(); if (event.button === 0) action(); },
    onClick: (event: MouseEvent) => { if (event.detail === 0) action(); },
  });
```

```css
/* savings-app/src/styles.css:201-204 (current) */
.np-key { border-radius: 8.5px; background: white; color: black; font-family: 'SF Compact', -apple-system, sans-serif; font-size: 23px; line-height: 28px; padding-bottom: 1px; box-shadow: 0 1px 0 #8990a0; }
.np-key:active { opacity: 1; background: #d1d5db; }
.np-delete { background: none; box-shadow: none; color: #595959; font-size: 22px; }
.np-delete:active { background: #0000000f; }
```

## Target

The key darkens in the frame after the touch and fades back over 200ms on release. Pressing is instant and releasing is soft, as on the iOS keyboard.

```tsx
  const release = (event: PointerEvent<HTMLElement>) => { delete event.currentTarget.dataset.pressed; };
  const press = (action: () => void) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => { event.preventDefault(); if (event.button !== 0) return; event.currentTarget.dataset.pressed = ''; action(); },
    onPointerUp: release, onPointerCancel: release, onPointerLeave: release,
    onClick: (event: MouseEvent) => { if (event.detail === 0) action(); },
  });
```

```css
.np-key { border-radius: 8.5px; background-color: white; color: black; font-family: 'SF Compact', -apple-system, sans-serif; font-size: 23px; line-height: 28px; padding-bottom: 1px; box-shadow: 0 1px 0 #8990a0; transition: background-color 200ms var(--ease-out); }
/* Set by Numpad.tsx as the finger lands (:active comes late on touch); darkens at once, fades back on release. */
.np-key[data-pressed] { background-color: #d1d5db; transition-duration: 0s; }
.np-delete { background-color: transparent; box-shadow: none; color: #595959; font-size: 22px; }
.np-delete[data-pressed] { background-color: #0000000f; }
```

## Repo conventions to follow

- State for CSS is set as a bare data attribute, like `data-keypad` on `.add-popup` and `data-shown` on `.toast`.
- Here it's written straight to the element and not through React state, so a key press doesn't render the pad.
- `--ease-out` is the existing token.

## Steps

1. In `savings-app/src/Numpad.tsx`, add the `release` function above `press`, and update `press` as in Target. Keep the comment above it and the `onClick` line unchanged.
2. In `savings-app/src/styles.css`, in `.np-key`, change `background: white` to `background-color: white` and add `transition: background-color 200ms var(--ease-out);` at the end.
3. Replace the `.np-key:active` rule with the comment and the `.np-key[data-pressed]` rule from Target.
4. In `.np-delete`, change `background: none` to `background-color: transparent`.
5. Replace `.np-delete:active` with `.np-delete[data-pressed]`, using `background-color`.

## Boundaries

- Do NOT keep the old `:active` rules next to the new ones: they would darken the key a second time after release.
- Do NOT change the other buttons: they act on release, so `:active` suits them.
- Do NOT change what the keys type or when.
- Do NOT add dependencies.
- Do NOT change colours, sizes, positions or wording.
- Do NOT commit, push or open a pull request unless asked.
- If the code doesn't match the "current" excerpts (it changed since the commit above), STOP and report instead of improvising.

## Verification

- **Mechanical** (from `savings-app/`; run `npm ci` first if `node_modules/` is missing):
  - `npm run typecheck` ends with no errors.
  - `npm run build` ends with `✓ built`.
- **Feel check**: run `npm run dev` and open `http://127.0.0.1:5175/?embed=1` in Chrome with the device toolbar on, set to 375 × 812 and touch, then:
  - Choose Custom and tap keys quickly: each darkens as the finger lands and fades back once, with no second flash.
  - Hold a key: it stays dark. Slide off it with the mouse: it clears.
  - Type with two fingers at once: both keys darken and both digits appear.
  - Try the delete key too.
  - Repeat on a real phone if possible: browsers differ in how late `:active` comes.
- **Done when**: a key's background is already grey in the first frame or two after touch-down, and returns to white about 200ms after release.
