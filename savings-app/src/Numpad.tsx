import type { MouseEvent, PointerEvent, Ref } from 'react';

// iOS number pad, reused from the fintech-app prototype (its Figma instance 5826:30781). Delete is an SF Symbol in
// Figma, drawn here with its Unicode equivalent.
export default function Numpad({ onDigit, onDelete, ref }: { onDigit: (digit: string) => void; onDelete: () => void; ref?: Ref<HTMLDivElement> }) {
  // Keys answer as the finger lands, so fast typing with two thumbs loses nothing: phones send no click for touches
  // that overlap. A click with detail 0 comes from a keyboard or a screen reader.
  const release = (event: PointerEvent<HTMLElement>) => { delete event.currentTarget.dataset.pressed; };
  const press = (action: () => void) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => { event.preventDefault(); if (event.button !== 0) return; event.currentTarget.dataset.pressed = ''; action(); },
    onPointerUp: release, onPointerCancel: release, onPointerLeave: release,
    onClick: (event: MouseEvent) => { if (event.detail === 0) action(); },
  });
  const key = (digit: string) => <button key={digit} type="button" className="np-key" {...press(() => onDigit(digit))}>{digit}</button>;
  return <div ref={ref} className="numpad" role="group" aria-label="Number pad" data-base-ui-swipe-ignore="">
    <div className="np-row">{['1', '2', '3'].map(key)}</div>
    <div className="np-row">{['4', '5', '6'].map(key)}</div>
    <div className="np-row">{['7', '8', '9'].map(key)}</div>
    <div className="np-row"><span className="np-blank" />{key('0')}<button type="button" className="np-key np-delete" aria-label="Delete" {...press(onDelete)}>⌫</button></div>
  </div>;
}
