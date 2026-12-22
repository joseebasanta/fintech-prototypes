# Animation plans: savings-app

Written from an audit of all motion in `savings-app/` at commit `c147ceb`. Each plan stands on its own.

| Plan | Title | Severity | Status |
| --- | --- | --- | --- |
| [001](001-plain-text-projection-rows.md) | Show the projection rows as plain text | HIGH | DONE |
| [002](002-reduced-motion-swipe-fade.md) | Make a swiped sheet fade under reduced motion | MEDIUM | DONE |
| [003](003-numpad-press-feedback.md) | Darken number pad keys the moment they are touched | MEDIUM | DONE |
| [004](004-overlay-follows-flick.md) | Let the overlay leave at the speed of the flick | MEDIUM | DONE |
| [005](005-shorter-yield-roll.md) | Shorten the yield roll in the sheet | MEDIUM | DONE |
| [006](006-solid-caret-while-typing.md) | Keep the caret solid while typing | LOW | DONE |

## Recommended order

001, 004, 002, 003, 005, 006: the biggest gain first, then the one-line fix, then the rest by severity.

## Dependencies

None. Any plan can be done alone or skipped. Plans 002, 003 and 004 edit different rules of `styles.css`; plans 005 and 006 edit different lines of `AddMoneySheet.tsx`. If one goes first, line numbers in the others may shift, but their excerpts still match.

## How the targets were checked

All six were applied together in a throwaway copy, where the typecheck and the build passed. The before and after figures come from Chromium with touch emulation, not from a real phone.
