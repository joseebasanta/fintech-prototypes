import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Drawer } from '@base-ui/react/drawer';
import { defaultPreset, maxCustomDigits, presetAmounts } from './data';
import { formatAmount, formatCents, yearlyYieldCents } from './money';
import Numpad from './Numpad';
import { RollingMoney } from './RollingNumber';
import { AssetImage } from './ui';

type Choice = number | 'custom'; // a preset in dollars, or the Custom tile

// "Add Money" floating sheet (Figma 5909:23702). Base UI's Drawer handles swipe-to-dismiss,
// focus trapping, Escape and the backdrop tap; the motion lives in styles.css.
export default function AddMoneySheet({ open, onOpenChange, onContinue, container, opener }: {
  open: boolean; onOpenChange: (open: boolean) => void; onContinue: (cents: number) => void; container: RefObject<HTMLElement | null>;
  opener: RefObject<HTMLElement | null>; // takes the focus back when the sheet closes
}) {
  const [choice, setChoice] = useState<Choice>(defaultPreset);
  const [digits, setDigits] = useState('');
  const [keypad, setKeypad] = useState(false);
  // Every opening starts from the frame's state: $5 selected, no custom amount. That happens once the sheet is gone,
  // so reopening it halfway brings back what was there.
  const reset = () => { setChoice(defaultPreset); setDigits(''); setKeypad(false); };

  // Touching the sheet while it leaves catches it: it reopens from where it is and the same finger can drag it. (Base
  // UI does this while it opens; flushSync has it open again before its own touch handler runs.) That touch only
  // catches, it doesn't press the button it lands on. Not after Continue: a double tap would bring the sheet back.
  const confirmed = useRef(false), caught = useRef(false);
  useEffect(() => { if (open) confirmed.current = false; }, [open]);
  const catchSheet = () => { caught.current = !open && !confirmed.current; if (caught.current) flushSync(() => onOpenChange(true)); };
  const skipCaughtClick = (event: MouseEvent) => { // a click with detail 0 comes from the keyboard
    if (caught.current && event.detail) event.stopPropagation();
    caught.current = false;
  };

  const custom = choice === 'custom';
  const cents = custom ? Number(digits || '0') : choice * 100;
  const typeDigit = (digit: string) => open && setDigits(value => (value + digit).replace(/^0+/, '').slice(0, maxCustomDigits));
  const deleteDigit = () => open && setDigits(value => value.slice(0, -1));

  // The physical keyboard types too while the number pad is up; Enter puts it away.
  useEffect(() => {
    if (!open || !keypad) return;
    const onKey = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) typeDigit(event.key);
      else if (event.key === 'Backspace') deleteDigit();
      else if (event.key === 'Enter') setKeypad(false);
      else return;
      event.preventDefault();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open, keypad]);

  const pick = (next: Choice) => { setChoice(next); setKeypad(next === 'custom'); };
  // Presets read like their tiles ("$5"); a typed amount always shows its cents ("$12.50").
  const label = custom ? formatCents(cents) : formatAmount(cents);
  // Long custom amounts step the 56px figure down so "$99,999.99" still fits the 295px line.
  const size = label.length <= 7 ? 56 : label.length <= 8 ? 50 : label.length <= 9 ? 46 : 42;

  return <Drawer.Root open={open} swipeDirection="down" onOpenChangeComplete={next => { if (!next) reset(); }} onOpenChange={(next, details) => {
    // Escape first puts the number pad away, then closes the sheet.
    if (!next && keypad && details.reason === 'escape-key') { details.cancel(); setKeypad(false); return; }
    onOpenChange(next);
  }}>
    <Drawer.Portal container={container}>
      <Drawer.Backdrop className="sheet-backdrop" data-node-id="5909:23700" />
      <Drawer.Viewport className="sheet-viewport">
        <Drawer.Popup className="add-popup" data-keypad={keypad || undefined} finalFocus={opener} onPointerDown={catchSheet} onClickCapture={skipCaughtClick}>
          <div className="add-sheet" data-node-id="5909:23702">
            <header className="add-header" data-node-id="5909:23703">
              <div className="add-title-row">
                <Drawer.Title className="add-title">Add Money</Drawer.Title>
                <Drawer.Close className="add-close" aria-label="Close" data-base-ui-swipe-ignore=""><span className="touch-target" /><AssetImage name="close" width={20} /></Drawer.Close>
              </div>
              <AssetImage name="divider" width={279} height={1} className="add-divider" />
            </header>
            <Drawer.Content className="add-content" data-node-id="5909:23712">
              <div className="add-amount-slot">
                {custom
                  ? <button type="button" className="add-amount" data-empty={!digits || undefined} style={{ fontSize: size }} aria-label={`Amount ${label}. ${keypad ? 'Done editing' : 'Edit amount'}`} onClick={() => setKeypad(value => !value)} data-base-ui-swipe-ignore="">{label}{keypad ? <span key={digits} className="add-caret" aria-hidden="true" /> : null}</button>
                  : <p className="add-amount" aria-live="polite">{label}</p>}
              </div>
              <p className="add-yield" data-node-id="5909:23723">+<RollingMoney cents={yearlyYieldCents(cents)} typed={custom} short /> / year with this deposit</p>
              <div className="add-tiles-slot" aria-hidden={keypad || undefined} inert={keypad || undefined}>
                <div className="add-tiles" role="radiogroup" aria-label="Amount" data-node-id="5909:23806">
                  {[...presetAmounts, 'custom' as const].map(value => <button key={value} type="button" role="radio" aria-checked={choice === value} className="add-tile" onClick={() => pick(value)}>
                    {value === 'custom' ? 'Custom' : `$${value}`}
                  </button>)}
                </div>
              </div>
              <button type="button" className="add-continue" data-node-id="5909:23799" disabled={cents === 0} onClick={() => { confirmed.current = true; onContinue(cents); }}>Continue</button>
            </Drawer.Content>
          </div>
          <div className="add-dock" />
          <div className="add-numpad"><Numpad onDigit={typeDigit} onDelete={deleteDigit} /></div>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>;
}
