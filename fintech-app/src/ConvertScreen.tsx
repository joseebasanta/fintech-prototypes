import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import AssetSheet from './AssetSheet';
import DestinationModal from './DestinationModal';
import FeeSheet from './FeeSheet';
import RateSheet from './RateSheet';
import Numpad from './Numpad';
import { convertForm } from './data';
import type { SourceAsset, Token } from './data';
import { currencyOf, money, quote } from './conversion';
import { RollingGroup, RollingMoney, RollingNumber } from './RollingNumber';
import type { ConvertDraft } from './conversion';
import type { Navigation, Notify } from './navigation';
import { AssetImage, HomeIndicator, JarAvatar, StatusBar } from './ui';
import type { Asset } from './ui';

const feeIcons: Record<(typeof convertForm.lines)[number]['icon'], Asset> = { subtract: 'feeSubtract', equal: 'feeEqual', multiply: 'feeMultiply' };

// "$520.83" + USDC → "520.83 USDC", as in the selected-state frame.
const sourceBalance = (asset: SourceAsset) => `${asset.balance.replace(/^[^\d]+/, '')} ${asset.ticker}`;
// "$1,284,567.89" → 128456789 cents, to compare against the typed amount.
const balanceCents = (asset: SourceAsset) => Math.round(Number(asset.balance.replace(/[^\d.]/g, '')) * 100);

// The pad has no decimal key, so digits fill from the cents: 1, 0, 0, 0, 0 → $100.00.
const maxDigits = 9;

// "$100.00" → 10000: the Figma placeholders as cents, so they can roll like live values.
const centsOf = (text: string) => Math.round(Number(text.replace(/[^\d.]/g, '')) * 100);

export default function ConvertScreen({ navigate, draft, onDraftChange }: { navigate: Navigation; notify: Notify; draft: ConvertDraft; onDraftChange: Dispatch<SetStateAction<ConvertDraft>> }) {
  const screen = useRef<HTMLElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [targetOpen, setTargetOpen] = useState(false);
  const { source, target, amount } = draft;
  const setSource = (next: SourceAsset) => onDraftChange(current => ({ ...current, source: next }));
  const setTarget = (next: Token) => onDraftChange(current => ({ ...current, target: next }));
  const setAmount = (change: (value: string) => string) => onDraftChange(current => ({ ...current, amount: change(current.amount) }));
  const [keypadOpen, setKeypadOpen] = useState(false);
  // Choices made on this visit fade in (swap-in); what the screen opened with doesn't animate.
  const opened = useRef({ source, target });
  const swapped = (changed: boolean) => changed ? 'swap-in' : undefined;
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
  // The fee comes out of the typed amount, so the amount itself can't be more than the balance.
  const overBalance = source !== null && cents > balanceCents(source);
  // Continue needs a source and an amount within its balance; until then it stays disabled.
  const ready = source !== null && cents > 0 && !overBalance;
  // The moment the amount goes over the balance, it shakes once (a single, non-reversible cue).
  useEffect(() => {
    if (!overBalance || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    amountButton.current?.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(1px)' }, { transform: 'translateX(0)' }],
      { duration: 360, easing: 'cubic-bezier(.23,1,.32,1)' },
    );
  }, [overBalance]);
  // Before an amount is typed, the lines keep the frame's reference values next to the $100.00 placeholder.
  // Each value rolls from the placeholder to the live number (and back when the amount is cleared).
  const lineValues = {
    subtract: <RollingMoney symbol={cents ? symbol : '$'} cents={cents ? live.fee : centsOf(convertForm.lines[0].value)} />,
    equal: <RollingMoney symbol={cents ? symbol : '$'} cents={cents ? live.total : centsOf(convertForm.lines[1].value)} />,
    multiply: <RollingNumber value={live.rate ?? Number(convertForm.lines[2].value)} decimals={4} />,
  };
  // With no amount typed, the breakdown uses the $100.00 placeholder: $0.25 + $0.25 = $0.50, matching the fee line.
  const breakdown = quote(cents || 10000, source, target);
  const received = cents && live.received !== null ? money(target.symbol, live.received) : null;
  function selectSource(asset: SourceAsset) { setSource(asset); setSheetOpen(false); }
  function selectTarget(token: Token) { setTarget(token); setTargetOpen(false); }
  // 5817:26946 (nothing chosen) and 5817:26953 (source selected) are two states of one screen.
  return <RollingGroup><section ref={screen} className={`screen convert-screen${source ? ' has-source' : ''}${keypadOpen ? ' has-keypad' : ''}`} aria-label="Convert" data-node-id={source ? '5817:26953' : '5817:26946'}><StatusBar />
    <header className="convert-navigation" data-node-id="5817:26950"><button className="back-button glass-button press" aria-label="Back to home" onClick={() => navigate('home')}><AssetImage name="back" /></button><h1>Convert</h1></header>

    <section className="convert-card white-card convert-source" aria-label="Convert from" data-node-id="5817:26947">
      <button className="convert-account press" aria-haspopup="dialog" aria-expanded={sheetOpen} onClick={() => setSheetOpen(true)}>
        <span className="convert-account-icon">{source ? <JarAvatar key={source.account} name={source.account} size={36} className={swapped(source.account !== opened.current.source?.account)} /> : <AssetImage name="addLine" width={20} />}</span>
        <span key={source ? `${source.account}-${source.id}` : 'empty'} className={['convert-account-copy', swapped(source !== opened.current.source)].filter(Boolean).join(' ')}>{source
          ? <><strong>{source.account}</strong><span className={overBalance ? 'is-error' : undefined} aria-live="polite">{overBalance ? `Only ${sourceBalance(source)} available` : sourceBalance(source)}</span></>
          : <><strong>{convertForm.sourceLabel}</strong><span>{convertForm.sourcePlaceholder}</span></>}</span>
        <span className="convert-chevron"><AssetImage name="chevron" width={20} /></span>
      </button>
      <AssetImage name="divider" width={327} height={1} className="convert-divider" />
      <button ref={amountButton} className={`convert-amount${amount ? ' filled' : ''}${overBalance ? ' is-error' : ''}`} aria-label={`Amount to convert: ${amount ? money(symbol, cents) : 'not entered'}${overBalance ? ', more than your balance' : ''}`} aria-expanded={keypadOpen} onClick={() => setKeypadOpen(true)}><RollingMoney typed symbol={amount ? symbol : '$'} cents={amount ? cents : centsOf(convertForm.amountPlaceholder)} /></button>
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
        <span className="token-select"><AssetImage key={`${target.id}-icon`} name={target.icon} width={20} className={['token-select-icon', swapped(target !== opened.current.target)].filter(Boolean).join(' ')} /><span key={target.id} className={swapped(target !== opened.current.target)}>{target.ticker}</span><AssetImage name="chevron" width={20} /></span>
      </button>
      <p className={`convert-amount${received ? ' filled' : ''}`} aria-label={`You receive: ${received ? `${received} ${target.ticker}` : 'not calculated yet'}`}><RollingMoney symbol={received ? target.symbol : '$'} cents={received && live.received !== null ? live.received : centsOf(convertForm.amountPlaceholder)} /></p>
    </section>

    <div ref={dock} className="convert-dock" data-node-id="5817:26952"><div className="dock-spacer" /><div className="confirm-button-container"><button className="confirm-button press" disabled={!ready} aria-describedby={ready ? undefined : 'convert-continue-hint'} onClick={() => { setKeypadOpen(false); navigate('confirmation'); }}>Continue</button><span id="convert-continue-hint" hidden>{overBalance ? 'The amount is more than your balance.' : 'Choose an account and enter an amount to continue.'}</span></div><div className="dock-safe-area" /></div>
    <div className="numpad-slot" inert={!keypadOpen}><Numpad ref={keypad} onDigit={typeDigit} onDelete={deleteDigit} /></div>
    <HomeIndicator />
    <AssetSheet open={sheetOpen} onOpenChange={setSheetOpen} onSelect={selectSource} container={screen} />
    <FeeSheet open={feesOpen} onOpenChange={setFeesOpen} lines={breakdown.parts.map(part => ({ label: part.label, value: money(symbol, part.cents) }))} total={money(symbol, breakdown.partsTotal)} container={screen} />
    <RateSheet open={rateOpen} onOpenChange={setRateOpen} pair={source && live.rate !== null ? { from: source.ticker, to: target.ticker, rate: live.rate } : null} container={screen} />
    <DestinationModal open={targetOpen} onOpenChange={setTargetOpen} onSelect={selectTarget} container={screen} />
  </section></RollingGroup>;
}
