import { useRef, useState } from 'react';
import AssetSheet from './AssetSheet';
import DestinationModal from './DestinationModal';
import { convertForm, defaultTarget } from './data';
import type { SourceAsset, Token } from './data';
import type { Navigation, Notify } from './navigation';
import { AssetImage, HomeIndicator, StatusBar } from './ui';
import type { Asset } from './ui';

const feeIcons: Record<(typeof convertForm.lines)[number]['icon'], Asset> = { subtract: 'feeSubtract', equal: 'feeEqual', multiply: 'feeMultiply' };

// "$520.83" + USDC → "520.83 USDC", as in the selected-state frame.
const sourceBalance = (asset: SourceAsset) => `${asset.balance.replace(/^[^\d]+/, '')} ${asset.ticker}`;

export default function ConvertScreen({ navigate, notify }: { navigate: Navigation; notify: Notify }) {
  const screen = useRef<HTMLElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [source, setSource] = useState<SourceAsset | null>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [target, setTarget] = useState<Token>(defaultTarget);
  function selectSource(asset: SourceAsset) { setSource(asset); setSheetOpen(false); }
  function selectTarget(token: Token) { setTarget(token); setTargetOpen(false); }
  // 5817:26946 (nothing chosen) and 5817:26953 (source selected) are two states of one screen.
  return <section ref={screen} className={`screen convert-screen${source ? ' has-source' : ''}`} aria-label="Convert" data-node-id={source ? '5817:26953' : '5817:26946'}><StatusBar />
    <header className="convert-navigation" data-node-id="5817:26950"><button className="back-button glass-button press" aria-label="Back to home" onClick={() => navigate('home')}><AssetImage name="back" /></button><h1>Convert</h1></header>

    <section className="convert-card white-card convert-source" aria-label="Convert from" data-node-id="5817:26947">
      <button className="convert-account press" aria-haspopup="dialog" aria-expanded={sheetOpen} onClick={() => setSheetOpen(true)}>
        <span className="convert-account-icon">{source ? <AssetImage name="user6" width={20} /> : <AssetImage name="addLine" width={20} />}</span>
        <span className="convert-account-copy">{source
          ? <><strong>{source.account}</strong><span>{sourceBalance(source)}</span></>
          : <><strong>{convertForm.sourceLabel}</strong><span>{convertForm.sourcePlaceholder}</span></>}</span>
        <span className="convert-chevron"><AssetImage name="chevron" width={20} /></span>
      </button>
      <AssetImage name="divider" width={327} height={1} className="convert-divider" />
      <p className="convert-amount" aria-label={`Amount, placeholder ${convertForm.amountPlaceholder}`}>{convertForm.amountPlaceholder}</p>
    </section>

    <ul className="convert-lines" data-node-id="5817:26948">{convertForm.lines.map(line => <li key={line.label}>
      <span className="convert-line-value"><span className="convert-line-icon"><AssetImage name={feeIcons[line.icon]} width={18} /></span>{line.value}</span>
      {line.link === 'all'
        ? <button className="convert-line-label underline" onClick={() => notify(line.info)}>{line.label}</button>
        : line.link
          ? <span className="convert-line-label">{line.label.slice(0, -line.link.length)}<button className="underline" onClick={() => notify(line.info)}>{line.link}</button></span>
          : <span className="convert-line-label">{line.label}</span>}
    </li>)}</ul>

    <section className="convert-card white-card convert-target" aria-label="Convert to" data-node-id="5817:26949">
      <button className="convert-target-row" aria-haspopup="dialog" aria-expanded={targetOpen} aria-label={`${convertForm.targetLabel}: ${target.ticker}. Change token`} onClick={() => setTargetOpen(true)}>
        <span className="convert-target-label">{convertForm.targetLabel}</span>
        <span className="token-select"><AssetImage name={target.icon} width={20} className="token-select-icon" /><span>{target.ticker}</span><AssetImage name="chevron" width={20} /></span>
      </button>
      <p className="convert-amount">{convertForm.amountPlaceholder}</p>
    </section>

    <div className="convert-dock" data-node-id="5817:26952"><div className="dock-spacer" /><div className="confirm-button-container"><button className="confirm-button press" onClick={() => navigate('confirmation')}>Continue</button></div><div className="dock-safe-area" /></div>
    <HomeIndicator />
    <AssetSheet open={sheetOpen} onOpenChange={setSheetOpen} onSelect={selectSource} container={screen} />
    <DestinationModal open={targetOpen} onOpenChange={setTargetOpen} onSelect={selectTarget} container={screen} />
  </section>;
}
