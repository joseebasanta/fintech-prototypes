# 004 — Let the overlay leave at the speed of the flick

- **Status**: DONE
- **Commit**: c147ceb
- **Severity**: MEDIUM
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 file, 1 line

## Problem

When the user flicks the Add Money sheet down, Base UI sets `--drawer-swipe-strength` (0.1 to 1, smaller for faster flicks) on both the sheet and the dark overlay. The sheet multiplies its duration by it; the overlay doesn't.

```css
/* savings-app/src/styles.css:141 (current) */
.sheet-backdrop[data-ending-style] { transition-duration: 350ms; }
```

```css
/* savings-app/src/styles.css:151 (current) */
.add-popup[data-ending-style] { transition-duration: calc(350ms * var(--drawer-swipe-strength, 1)); }
```

On a hard flick (strength 0.27) the sheet was gone by about 130ms with the overlay still at 21% opacity in the last frame measured before that. Both are removed when the sheet finishes, so the overlay is cut off and the screen blinks brighter.

## Target

The overlay uses the sheet's own formula, so the two leave as one.

```css
.sheet-backdrop[data-ending-style] { transition-duration: calc(350ms * var(--drawer-swipe-strength, 1)); } /* leaves with the sheet, however hard it was thrown */
```

## Repo conventions to follow

- Copy the pattern already on `.add-popup[data-ending-style]`, including the `, 1` fallback.

## Steps

1. In `savings-app/src/styles.css`, replace the `.sheet-backdrop[data-ending-style] { transition-duration: 350ms; }` line with the one in Target.

## Boundaries

- Do NOT change the other `.sheet-backdrop` rules or any `.add-popup` rule.
- Do NOT add dependencies.
- Do NOT change colours, sizes, positions or wording.
- Do NOT commit, push or open a pull request unless asked.
- If the code doesn't match the "current" excerpts (it changed since the commit above), STOP and report instead of improvising.

## Verification

- **Mechanical** (from `savings-app/`; run `npm ci` first if `node_modules/` is missing):
  - `npm run typecheck` ends with no errors.
  - `npm run build` ends with `✓ built`.
- **Feel check**: run `npm run dev` and open `http://127.0.0.1:5175/?embed=1` in Chrome with the device toolbar on, set to 375 × 812 and touch, then:
  - Flick the sheet down hard several times: the overlay clears together with it, with no blink at the end.
  - Drag it down slowly and let go near the bottom: both still ease out.
  - Close with the X: the same 350ms fade as before.
  - In the Animations panel at 10% speed, both bars end together after a flick.
- **Done when**: after a hard flick the overlay's opacity is at or near 0 in the last frame before the sheet is removed.
