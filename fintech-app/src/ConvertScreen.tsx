import { useEffect, useRef, useState } from 'react';
import AssetSheet from './AssetSheet';
import DestinationModal from './DestinationModal';
import FeeSheet from './FeeSheet';
import RateSheet from './RateSheet';
import Numpad from './Numpad';
import { conversionPricing, convertForm, defaultTarget } from './data';
import type { SourceAsset, Token } from './data';
import type { Navigation, Notify } from './navigation';
import { AssetImage, HomeIndicator, StatusBar } from './ui';
import type { Asset } from './ui';

const feeIcons: Record<(typeof convertForm.lines)[number]['icon'], Asset> = { subtract: 'feeSubtract', equal: 'feeEqual', multiply: 'feeMultiply' };

// "$520.83" + USDC → "520.83 USDC", as in the selected-state frame.
const sourceBalance = (asset: SourceAsset) => `${asset.balance.replace(/^[^\d]+/, '')} ${asset.ticker}`;

// The pad has no decimal key, so digits fill from the cents: 1, 0, 0, 0, 0 → $100.00.
const maxDigits = 9;
const money = (symbol: string, cents: number) => `${symbol}${Math.floor(cents / 100).toLocaleString('en-US')}.${String(cents % 100).padStart(2, '0')}`;
const currencyOf = (asset: SourceAsset | null) => asset?.balance.match(/^[^\d]+/)?.[0] ?? '$';

// Fee and total come off the source amount; the target receives total × rate. All in whole cents.
function quote(cents: number, source: SourceAsset | null, target: Token) {
  const { feeRate, feeParts, usdPrice } = conversionPricing;
  const rate = source ? usdPrice[source.ticker] / usdPrice[target.ticker] : null;
  const fee = Math.round(cents * feeRate);
  const total = cents - fee;
  const parts = feeParts.map(part => ({ label: part.label, cents: Math.round(cents * part.rate) }));
  const partsTotal = parts.reduce((sum, part) => sum + part.cents, 0);
  return { rate, fee, total, parts, partsTotal, received: rate === null ? null : Math.round(total * rate) };
}

export default function ConvertScreen({ navigate, notify }: { navigate: Navigation; notify: Notify }) {
  const screen = useRef<HTMLElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [source, setSource] = useState<SourceAsset | null>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [target, setTarget] = useState<Token>(defaultTarget);
  const [amount, setAmount] = useState('');
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [feesOpen, setFeesOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const amountButton = useRef<HTMLButtonElement>(null);
  const keypad = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const typeDigit = (digit: string) => setAmount(value => (value === '' && digit === '0') || value.length >= maxDigits ? value : value + digit);
  const deleteDigit = () => setAmount(value => value.slice(0, -1));
  // 5817:26960: while the pad is open, physical keys type too, and a tap anywhere else closes it.
  useEffect(() => {
    if (!keypadOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) typeDigit(event.key);
      else if (event.key === 'Backspace') deleteDigit();
      else if (event.key === 'Escape' || event.key === 'Enter') setKeypadOpen(false);
    };
    const onPointer = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (![keypad, amountButton, dock].some(ref => ref.current?.contains(target))) setKeypadOpen(false);
    };
    addEventListener('keydown', onKey); screen.current?.addEventListener('pointerdown', onPointer);
    const node = screen.current;
    return () => { removeEventListener('keydown', onKey); node?.removeEventListener('pointerdown', onPointer); };
  }, [keypadOpen]);
  const symbol = currencyOf(source);
  const cents = Number(amount || 0);
  const live = quote(cents, source, target);
  // Before an amount is typed, the lines keep the frame's reference values next to the $100.00 placeholder.
  const lineValues = {
    subtract: cents ? money(symbol, live.fee) : convertForm.lines[0].value,
    equal: cents ? money(symbol, live.total) : convertForm.lines[1].value,
    multiply: live.rate === null ? convertForm.lines[2].value : live.rate.toFixed(4),
  };
  // With no amount typed, the breakdown uses the $100.00 placeholder, which gives the frame's $0.22 + $0.22 = $0.44.
  const breakdown = quote(cents || 10000, source, target);
  const received = cents && live.received !== null ? money(target.symbol, live.received) : null;
  function selectSource(asset: SourceAsset) { setSource(asset); setSheetOpen(false); }
  function selectTarget(token: Token) { setTarget(token); setTargetOpen(false); }
  // 5817:26946 (nothing chosen) and 5817:26953 (source selected) are two states of one screen.
  return <section ref={screen} className={`screen convert-screen${source ? ' has-source' : ''}${keypadOpen ? ' has-keypad' : ''}`} aria-label="Convert" data-node-id={source ? '5817:26953' : '5817:26946'}><StatusBar />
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
      <button ref={amountButton} className={`convert-amount${amount ? ' filled' : ''}`} aria-label={`Amount to convert: ${amount ? money(symbol, cents) : 'not entered'}`} aria-expanded={keypadOpen} onClick={() => setKeypadOpen(true)}>{amount ? money(symbol, cents) : convertForm.amountPlaceholder}</button>
    </section>

    <ul className="convert-lines" data-node-id="5817:26948">{convertForm.lines.map(line => <li key={line.label}>
      <span className="convert-line-value"><span className="convert-line-icon"><AssetImage name={feeIcons[line.icon]} width={18} /></span>{lineValues[line.icon]}</span>
      {line.link === 'all'
        ? <button className="convert-line-label underline" aria-haspopup="dialog" aria-expanded={rateOpen} onClick={() => { setKeypadOpen(false); setRateOpen(true); }}>{line.label}</button>
        : line.link
          ? <span className="convert-line-label">{line.label.slice(0, -line.link.length)}<button className="underline" aria-haspopup="dialog" aria-expanded={feesOpen} aria-label="Conversion fee breakdown" onClick={() => { setKeypadOpen(false); setFeesOpen(true); }}>{line.link}</button></span>
          : <span className="convert-line-label">{line.label}</span>}
    </li>)}</ul>

    <section className="convert-card white-card convert-target" aria-label="Convert to" data-node-id="5817:26949">
      <button className="convert-target-row" aria-haspopup="dialog" aria-expanded={targetOpen} aria-label={`${convertForm.targetLabel}: ${target.ticker}. Change token`} onClick={() => setTargetOpen(true)}>
        <span className="convert-target-label">{convertForm.targetLabel}</span>
        <span className="token-select"><AssetImage name={target.icon} width={20} className="token-select-icon" /><span>{target.ticker}</span><AssetImage name="chevron" width={20} /></span>
      </button>
      <p className={`convert-amount${received ? ' filled' : ''}`} aria-label={`You receive: ${received ? `${received} ${target.ticker}` : 'not calculated yet'}`}>{received ?? convertForm.amountPlaceholder}</p>
    </section>

    <div ref={dock} className="convert-dock" data-node-id="5817:26952"><div className="dock-spacer" /><div className="confirm-button-container"><button className="confirm-button press" onClick={() => { setKeypadOpen(false); navigate('confirmation'); }}>Continue</button></div><div className="dock-safe-area" /></div>
    <div className="numpad-slot" inert={!keypadOpen}><Numpad ref={keypad} onDigit={typeDigit} onDelete={deleteDigit} /></div>
    <HomeIndicator />
    <AssetSheet open={sheetOpen} onOpenChange={setSheetOpen} onSelect={selectSource} container={screen} />
    <FeeSheet open={feesOpen} onOpenChange={setFeesOpen} lines={breakdown.parts.map(part => ({ label: part.label, value: money(symbol, part.cents) }))} total={money(symbol, breakdown.partsTotal)} container={screen} />
    <RateSheet open={rateOpen} onOpenChange={setRateOpen} pair={source && live.rate !== null ? { from: source.ticker, to: target.ticker, rate: live.rate } : null} container={screen} />
    <DestinationModal open={targetOpen} onOpenChange={setTargetOpen} onSelect={selectTarget} container={screen} />
  </section>;
}
