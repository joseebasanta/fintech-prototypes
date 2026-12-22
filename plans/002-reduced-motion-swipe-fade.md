# 002 — Make a swiped sheet fade under reduced motion

- **Status**: DONE
- **Commit**: c147ceb
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 1 file, about 8 lines in one media query

## Problem

With "reduce motion" on, the Add Money sheet should fade in and out without sliding. It does with the close button, but not after a swipe down: the sheet jumps back up to its resting place (150px in the test), turns invisible at once, and about 15ms later the dark overlay, still at 72%, disappears with it.

```css
/* savings-app/src/styles.css:206-212 (current) */
@media (prefers-reduced-motion: reduce) {
  .add-popup, .sheet-backdrop { transition-property: opacity; }
  .add-popup[data-starting-style], .add-popup[data-ending-style] { transform: none; opacity: 0; }
  .add-dock, .add-tiles-slot, .numpad, .projection-grip, .add-tile, .add-close, .add-continue, .glass-button, .balance { transition: none; }
  .toast { transform: none; transition-property: opacity, visibility; }
  .add-caret { animation: none; }
}
```

Two causes:

- `transform: none` in the ending state drops the distance the finger had moved the sheet.
- On release, Base UI adds `data-ending-style` while `data-swiping` is still on the element, and `.add-popup[data-swiping]` turns transitions off. Opacity therefore reaches 0 with no transition. Base UI finds nothing running and removes the sheet and the overlay.

The same block also removes two transitions that move nothing: the ring on the chosen amount and the dimming of Continue. Reduced motion should keep those.

## Target

The sheet fades over 200ms wherever it is, the overlay fades with it, and the ring and the dimming stay.

```css
@media (prefers-reduced-motion: reduce) {
  /* The sheet fades where it is, even where a swipe left it. While data-swiping is still on, transitions are off, so
     the fade starts once it's gone. */
  .add-popup, .sheet-backdrop { transition: opacity 200ms ease; }
  .add-popup[data-ending-style], .sheet-backdrop[data-ending-style] { transition-duration: 200ms; }
  .add-popup[data-starting-style], .add-popup[data-ending-style] { transform: translateY(var(--drawer-swipe-movement-y, 0px)); translate: 0 calc(var(--drawer-swipe-movement-y, 0px) * (1 / var(--zoom, 1) - 1)); }
  .add-popup[data-starting-style], .add-popup[data-ending-style]:not([data-swiping]) { opacity: 0; }
  .add-dock, .add-tiles-slot, .numpad, .projection-grip, .add-close, .glass-button, .balance { transition: none; }
  .add-tile { transition: box-shadow 150ms var(--ease-out); }
  .add-continue { transition: opacity 200ms var(--ease-out); }
  .toast { transform: none; transition-property: opacity, visibility; }
  .add-caret { animation: none; }
}
```

## Repo conventions to follow

- All reduced-motion rules live in this one block at the end of `styles.css`; keep them there.
- `--drawer-swipe-movement-y` and `--zoom` are used the same way in the normal `.add-popup` rule. Copy the formula exactly: it corrects for the scaled phone screen.
- `--ease-out` is the existing token. `200ms ease` is the value for reduced-motion fades.

## Steps

1. In the `@media (prefers-reduced-motion: reduce)` block of `savings-app/src/styles.css`, replace the two `.add-popup` lines at the top with the comment and the first four rules from Target.
2. In the long `transition: none` list, remove `.add-tile` and `.add-continue`.
3. Below that list, add the `.add-tile` and `.add-continue` rules from Target.
4. Leave the `.toast` and `.add-caret` lines as they are.

## Boundaries

- Do NOT change any rule outside this media query, or any `.tsx` file.
- Do NOT remove `:not([data-swiping])`: without it the fade is skipped again.
- Do NOT add dependencies.
- Do NOT change colours, sizes, positions or wording.
- Do NOT commit, push or open a pull request unless asked.
- If the code doesn't match the "current" excerpts (it changed since the commit above), STOP and report instead of improvising.

## Verification

- **Mechanical** (from `savings-app/`; run `npm ci` first if `node_modules/` is missing):
  - `npm run typecheck` ends with no errors.
  - `npm run build` ends with `✓ built`.
- **Feel check**: run `npm run dev` and open `http://127.0.0.1:5175/?embed=1` in Chrome with the device toolbar on, set to 375 × 812 and touch, then:
  - In the Rendering panel, set `prefers-reduced-motion` to `reduce`.
  - Swipe the sheet down and let go: it fades where the finger left it, never jumps up, and the overlay fades with it.
  - Close with the X, tap outside, press Escape, and reopen: each is a short fade with no slide.
  - Swipe down a little and let go slowly: the sheet returns to its place.
  - Tap different amounts: the ring eases in. Choose Custom: Continue dims smoothly.
  - Set reduced motion back to off: the sheet slides as before.
- **Done when**: with reduced motion on, a swipe to dismiss shows several frames of falling opacity for both sheet and overlay, with the sheet's top edge staying put.
