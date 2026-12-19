import { Fragment } from 'react';
import type { RefObject } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { sourceAccounts } from './data';
import type { SourceAsset } from './data';
import { AssetImage } from './ui';

// Bottom sheet from Figma node 5826:30877. Base UI handles swipe-to-dismiss,
// focus trapping and Escape; the motion lives in styles.css.
export default function AssetSheet({ open, onOpenChange, onSelect, container }: {
  open: boolean; onOpenChange: (open: boolean) => void; onSelect: (asset: SourceAsset) => void; container: RefObject<HTMLElement | null>;
}) {
  return <Drawer.Root open={open} onOpenChange={next => onOpenChange(next)} swipeDirection="down">
    <Drawer.Portal container={container}>
      <Drawer.Backdrop className="sheet-backdrop" data-node-id="5817:26992" />
      <Drawer.Viewport className="sheet-viewport">
      <Drawer.Popup className="asset-sheet" data-node-id="5827:34246">
        <header className="sheet-header" data-node-id="5827:34248">
          <span className="sheet-action-spacer" aria-hidden="true" />
          <Drawer.Title className="sheet-title">Select Asset</Drawer.Title>
          <Drawer.Close className="sheet-close press" aria-label="Close" data-base-ui-swipe-ignore=""><AssetImage name="closeLarge" /></Drawer.Close>
        </header>
        <AssetImage name="sheetDivider" width={375} height={1} className="sheet-divider" />
        <Drawer.Content className="sheet-content" data-node-id="5827:34249">
          {sourceAccounts.map((group, index) => <Fragment key={group.account}>
            {index > 0 ? <AssetImage name="listDivider" width={359} height={1} className="sheet-list-divider" /> : null}
            <section className="sheet-group" aria-labelledby={`sheet-${index}`}>
              <h3 id={`sheet-${index}`}>{group.account}</h3>
              <ul>{group.assets.map(asset => <li key={asset.id}>
                <button className="sheet-asset" onClick={() => onSelect({ ...asset, account: group.account })}>
                  <span className="sheet-asset-icon"><AssetImage name={asset.icon} width={40} /></span>
                  <span className="sheet-asset-copy"><strong>{asset.name}</strong><span>{asset.ticker}</span></span>
                  <span className="sheet-asset-balance">{asset.balance}</span>
                </button>
              </li>)}</ul>
            </section>
          </Fragment>)}
        </Drawer.Content>
        <div className="sheet-home-indicator" aria-hidden="true" />
      </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>;
}
