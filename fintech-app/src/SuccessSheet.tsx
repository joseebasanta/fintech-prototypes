import { useEffect } from 'react';
import type { RefObject } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { AssetImage } from './ui';

// "Conversion successful" (Figma 5858:12544). It closes by itself after a few seconds, or
// sooner with a swipe down, a tap on the backdrop or Escape; once closed, the flow goes home.
const autoCloseMs = 3000;

export default function SuccessSheet({ open, onOpenChange, onClosed, paid, received, container }: {
  open: boolean; onOpenChange: (open: boolean) => void; onClosed: () => void; paid: string; received: string; container: RefObject<HTMLElement | null>;
}) {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => onOpenChange(false), autoCloseMs);
    return () => clearTimeout(timer);
  }, [open, onOpenChange]);
  return <Drawer.Root open={open} onOpenChange={next => onOpenChange(next)} onOpenChangeComplete={isOpen => { if (!isOpen) onClosed(); }} swipeDirection="down">
    <Drawer.Portal container={container}>
      <Drawer.Backdrop className="sheet-backdrop" data-node-id="5817:27035" />
      <Drawer.Viewport className="sheet-viewport">
        <Drawer.Popup className="success-sheet" data-node-id="5817:27036">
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
