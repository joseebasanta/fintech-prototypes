import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { AssetImage } from './ui';

// "Conversion successful" (Figma 5858:12544). It closes by itself after a few seconds, or
// sooner with a swipe down, a tap on the backdrop or Escape; once closed, the flow goes home.
// While a finger holds the sheet the countdown pauses; on release it resumes with what was
// left, never less than a moment to finish reading.
const autoCloseMs = 4000;
const minAfterRelease = 1200;

export default function SuccessSheet({ open, onOpenChange, onClosed, paid, received, container }: {
  open: boolean; onOpenChange: (open: boolean) => void; onClosed: () => void; paid: string; received: string; container: RefObject<HTMLElement | null>;
}) {
  const [held, setHeld] = useState(false);
  const remaining = useRef(autoCloseMs);
  useEffect(() => {
    if (!open) { remaining.current = autoCloseMs; return; }
    if (held) return;
    const started = performance.now();
    const timer = setTimeout(() => onOpenChange(false), remaining.current);
    return () => { clearTimeout(timer); remaining.current = Math.max(minAfterRelease, remaining.current - (performance.now() - started)); };
  }, [open, held, onOpenChange]);
  useEffect(() => {
    if (!held) return;
    const release = () => setHeld(false);
    addEventListener('pointerup', release); addEventListener('pointercancel', release);
    return () => { removeEventListener('pointerup', release); removeEventListener('pointercancel', release); };
  }, [held]);
  return <Drawer.Root open={open} onOpenChange={next => onOpenChange(next)} onOpenChangeComplete={isOpen => { if (!isOpen) onClosed(); }} swipeDirection="down">
    <Drawer.Portal container={container}>
      <Drawer.Backdrop className="sheet-backdrop" data-node-id="5817:27035" />
      <Drawer.Viewport className="sheet-viewport">
        <Drawer.Popup className="success-sheet" data-node-id="5817:27036" onPointerDown={() => setHeld(true)}>
          <div className="success-grabber" aria-hidden="true" />
          <div className="success-content">
            <span className="success-icon"><AssetImage name="successCheck" /></span>
            <Drawer.Title className="success-text">You convert <em>{paid}</em> for <em>{received}</em></Drawer.Title>
          </div>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>;
}
