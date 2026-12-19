import type { RefObject } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { rateHistory } from './data';
import { AssetImage } from './ui';
import type { Asset } from './ui';

export type RatePair = { from: string; to: string; rate: number };

const tokenIcons: Record<string, Asset> = { USDC: 'rateUsdc', USDT: 'rateUsdt', PYUSD: 'pyusd40', EURC: 'eurc40', DAI: 'dai40' };
const axisLabel = (value: number) => String(Number(value.toFixed(5)));

// Bottom sheet from Figma node 5858:12543. With a source chosen it shows the live pair and rate;
// before that it shows the frame's reference pair. Base UI handles swipe, focus and Escape.
export default function RateSheet({ open, onOpenChange, pair, container }: {
  open: boolean; onOpenChange: (open: boolean) => void; pair: RatePair | null; container: RefObject<HTMLElement | null>;
}) {
  const from = pair?.from ?? rateHistory.reference.from;
  const to = pair?.to ?? rateHistory.reference.to;
  const headline = pair ? `1 ${pair.from} = ${pair.rate.toFixed(4)} ${pair.to}` : rateHistory.reference.text;
  const scale = (pair?.rate ?? rateHistory.baseRate) / rateHistory.baseRate;
  const labels = rateHistory.labels.map(label => axisLabel(label * scale));
  return <Drawer.Root open={open} onOpenChange={next => onOpenChange(next)} swipeDirection="down">
    <Drawer.Portal container={container}>
      <Drawer.Backdrop className="sheet-backdrop" data-node-id="5817:27021" />
      <Drawer.Viewport className="sheet-viewport">
        <Drawer.Popup className="asset-sheet rate-sheet" data-node-id="5827:34496">
          <header className="sheet-header" data-node-id="5827:34498">
            <span className="sheet-action-spacer" aria-hidden="true" />
            <Drawer.Title className="sheet-title">Exchange Rate</Drawer.Title>
            <Drawer.Close className="sheet-close press" aria-label="Close" data-base-ui-swipe-ignore=""><AssetImage name="closeLarge" /></Drawer.Close>
          </header>
          <AssetImage name="sheetDivider" width={375} height={1} className="sheet-divider" />
          <Drawer.Content className="rate-content" data-node-id="5827:34500">
            <div className="rate-current" data-node-id="5827:34501">
              <span className="rate-tokens" aria-hidden="true"><AssetImage name={tokenIcons[from]} width={40} /><AssetImage name={tokenIcons[to]} width={40} /></span>
              <p className="rate-headline">{headline}</p>
            </div>
            <AssetImage name="rateDivider" width={375} height={1} className="rate-divider" />
            <section className="rate-history" aria-labelledby="rate-history-title" data-node-id="5827:34513">
              <h3 id="rate-history-title">Rate history</h3>
              <div className="rate-chart" role="img" aria-label={`Rate history from ${rateHistory.dates[0]} to today, falling from ${labels[1]} to ${labels[labels.length - 1]}`}>
                <div className="rate-y" aria-hidden="true">{labels.map(label => <span key={label}>{label}</span>)}</div>
                <div className="rate-plot" aria-hidden="true">
                  <AssetImage name="rateGrid" width={265} height={245} />
                  <AssetImage name="rateLine" width={265} height={166} className="rate-line" />
                  <AssetImage name="rateDot" width={18} height={18} className="rate-dot" />
                  <div className="rate-x">{rateHistory.dates.map(date => <span key={date}>{date}</span>)}</div>
                </div>
              </div>
            </section>
          </Drawer.Content>
          <div className="sheet-home-indicator" aria-hidden="true" />
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>;
}
