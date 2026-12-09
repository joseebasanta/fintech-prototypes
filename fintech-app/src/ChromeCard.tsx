import { AssetImage } from './ui';
import type { Asset } from './ui';
import type { Notify } from './navigation';

const strokes: { asset: Asset; className: string; kind: string }[] = [
  { asset: 'stroke1Glow', className: 'stroke-1', kind: 'glow' },
  { asset: 'stroke1Ribbon', className: 'stroke-1', kind: 'ribbon' },
  { asset: 'stroke1Specular', className: 'stroke-1-specular', kind: 'specular' },
  { asset: 'stroke2Glow', className: 'stroke-2', kind: 'glow' },
  { asset: 'stroke2Ribbon', className: 'stroke-2', kind: 'ribbon' },
  { asset: 'stroke2Specular', className: 'stroke-2-specular', kind: 'specular' },
];

export default function ChromeCard({ notify }: { notify: Notify }) {
  return <div className="chrome-wrapper"><div className="chrome-card" data-node-id="5799:26083">
    <AssetImage name="blueReflection" width={277} height={172} className="blue-reflection" />
    <AssetImage name="yellowReflection" width={212} height={147} className="yellow-reflection" />
    {strokes.map(stroke => <div key={stroke.asset} className={`chrome-stroke ${stroke.className}`} aria-hidden="true"><div className="stroke-rotation"><AssetImage name={stroke.asset} width={stroke.kind === 'glow' ? 392 : stroke.kind === 'ribbon' ? 365 : 360} height={stroke.kind === 'glow' ? 152 : stroke.kind === 'ribbon' ? 125 : 120} className={`stroke-${stroke.kind}`} /></div></div>)}
    <div className="chrome-rim" aria-hidden="true" />
    <button className="get-card glass-button" onClick={() => notify('The card screen will be added in a future iteration.')}><AssetImage name="cardMoney" width={16} /><span>Get Card</span></button>
  </div></div>;
}
