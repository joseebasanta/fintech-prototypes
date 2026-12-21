import type { PointerEvent, Ref } from 'react';

// iOS number pad, reused from the fintech-app prototype (its Figma instance 5826:30781). Delete is an SF Symbol in
// Figma, drawn here with its Unicode equivalent.
export default function Numpad({ onDigit, onDelete, ref }: { onDigit: (digit: string) => void; onDelete: () => void; ref?: Ref<HTMLDivElement> }) {
  const hold = (event: PointerEvent) => event.preventDefault();
  const key = (digit: string) => <button key={digit} type="button" className="np-key" onPointerDown={hold} onClick={() => onDigit(digit)}>{digit}</button>;
  return <div ref={ref} className="numpad" role="group" aria-label="Number pad" data-base-ui-swipe-ignore="">
    <div className="np-row">{['1', '2', '3'].map(key)}</div>
    <div className="np-row">{['4', '5', '6'].map(key)}</div>
    <div className="np-row">{['7', '8', '9'].map(key)}</div>
    <div className="np-row"><span className="np-blank" />{key('0')}<button type="button" className="np-key np-delete" aria-label="Delete" onPointerDown={hold} onClick={onDelete}>⌫</button></div>
  </div>;
}
