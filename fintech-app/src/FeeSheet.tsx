import type { RefObject } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { AssetImage } from './ui';

export type FeeLine = { label: string; value: string };

// Floating sheet from Figma node 5858:12542 ("modal fee breakdown"). Base UI handles
// swipe-to-dismiss, focus trapping and Escape; the motion lives in styles.css.
export default function FeeSheet({ open, onOpenChange, lines, total, container }: {
  open: boolean; onOpenChange: (open: boolean) => void; lines: FeeLine[]; total: string; container: RefObject<HTMLElement | null>;
}) {
  return <Drawer.Root open={open} onOpenChange={next => onOpenChange(next)} swipeDirection="down">
    <Drawer.Portal container={container}>
      <Drawer.Backdrop className="sheet-backdrop" data-node-id="5817:27012" />
      <Drawer.Viewport className="sheet-viewport">
        <Drawer.Popup className="fee-sheet" data-node-id="5827:33563">
          <header className="fee-header" data-node-id="5827:33565">
            <Drawer.Close className="sheet-close press" aria-label="Close" data-base-ui-swipe-ignore=""><AssetImage name="closeLarge" /></Drawer.Close>
          </header>
          <AssetImage name="modalDivider" width={343} height={1} className="fee-divider" />
          <Drawer.Content className="fee-content" data-node-id="5827:33566">
            <Drawer.Title className="fee-title">Fees breakdown</Drawer.Title>
            <dl className="fee-list" data-node-id="5827:33570">
              {lines.map(line => <div key={line.label} className="fee-row"><dt>{line.label}</dt><dd>{line.value}</dd></div>)}
            </dl>
            <AssetImage name="feeDivider" width={311} height={1} className="fee-dashed" />
            <div className="fee-total" data-node-id="5827:33577">
              <p><span>Total</span><span>{total}</span></p>
              <small>Included in the amount you will convert</small>
            </div>
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>;
}
