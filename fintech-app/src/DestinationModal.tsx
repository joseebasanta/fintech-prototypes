import { Fragment, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { destinationTokens } from './data';
import type { Token } from './data';
import Keyboard from './Keyboard';
import { AssetImage } from './ui';

// "Convert to" modal from Figma node 5826:32220: floating card with search and
// token list, plus the keyboard. Base UI handles focus trapping, Escape and
// outside presses; the motion lives in styles.css.
export default function DestinationModal({ open, onOpenChange, onSelect, container }: {
  open: boolean; onOpenChange: (open: boolean) => void; onSelect: (token: Token) => void; container: RefObject<HTMLElement | null>;
}) {
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const tokens = destinationTokens.filter(token => !term || `${token.name} ${token.ticker}`.toLowerCase().includes(term));
  return <Dialog.Root open={open} onOpenChange={next => onOpenChange(next)} onOpenChangeComplete={isOpen => { if (!isOpen) setQuery(''); }}>
    <Dialog.Portal container={container}>
      <Dialog.Backdrop className="sheet-backdrop" data-node-id="5817:27002" />
      <Dialog.Popup className="dest-popup" initialFocus={search} data-node-id="5854:12541">
        <div className="dest-card" data-node-id="5850:12376">
          <header className="sheet-header">
            <span className="sheet-action-spacer" aria-hidden="true" />
            <Dialog.Title className="sheet-title">Convert to</Dialog.Title>
            <Dialog.Close className="sheet-close press" aria-label="Close"><AssetImage name="closeLarge" /></Dialog.Close>
          </header>
          <AssetImage name="modalDivider" width={343} height={1} className="dest-divider" />
          <div className="dest-content">
            <label className="dest-search" data-node-id="5850:12382">
              <AssetImage name="search" width={20} />
              <input ref={search} type="search" inputMode="none" autoComplete="off" spellCheck={false} placeholder="Search token" aria-label="Search token" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <ul className="dest-list" data-node-id="5850:12387">
              {tokens.map((token, index) => <Fragment key={token.id}>
                {index > 0 ? <li aria-hidden="true"><AssetImage name="tokenDivider" width={283} height={1} className="dest-token-divider" /></li> : null}
                <li><button className="sheet-asset" onClick={() => onSelect(token)}>
                  <span className="sheet-asset-icon"><AssetImage name={token.icon} width={40} /></span>
                  <span className="sheet-asset-copy"><strong>{token.name}</strong><span>{token.ticker}</span></span>
                </button></li>
              </Fragment>)}
              {tokens.length === 0 ? <li className="dest-empty" role="status">No tokens match “{query.trim()}”</li> : null}
            </ul>
          </div>
        </div>
        <Keyboard onType={text => setQuery(value => value + text)} onDelete={() => setQuery(value => value.slice(0, -1))} />
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
