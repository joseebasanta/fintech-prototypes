import { useCallback, useRef, useState } from 'react';
import SuccessSheet from './SuccessSheet';
import { currencyOf, money, quote, tokenArt } from './conversion';
import type { ConversionRecord, ConvertDraft } from './conversion';
import { exchange } from './data';
import type { Navigation, Notify } from './navigation';
import { AssetImage, ConversionTokens, JarAvatar, HomeIndicator, StatusBar } from './ui';

// Shows what was chosen on Convert. Opened without a source and amount (from the screen
// switcher or a link), it falls back to the frame's reference values.
const short = (amount: string) => amount.replace(/\.00$/, '');

function review(draft: ConvertDraft) {
  const cents = Number(draft.amount || 0);
  const { source, target } = draft;
  const live = source && cents ? quote(cents, source, target) : null;
  if (!source || !live || live.rate === null || live.received === null) {
    return { title: exchange.title, from: 'USDC', to: 'USDT', amount: exchange.from, received: exchange.to, fees: exchange.fees, rate: exchange.rate, account: exchange.account, paid: exchange.paid, got: exchange.received };
  }
  const symbol = currencyOf(source);
  return {
    title: `Confirm convertion of ${source.ticker} to ${target.ticker}`, from: source.ticker, to: target.ticker,
    amount: money(symbol, cents), received: money(target.symbol, live.received), fees: money(symbol, live.fee), rate: live.rate.toFixed(4), account: source.account,
    // The success sheet drops whole-number cents, as the frame does ("$100 USDT").
    paid: `${short(money(symbol, cents))} ${source.ticker}`, got: `${short(money(target.symbol, live.received))} ${target.ticker}`,
  };
}

export default function ConfirmationScreen({ navigate, draft, onConfirmed }: { navigate: Navigation; notify: Notify; draft: ConvertDraft; onConfirmed: (record: ConversionRecord) => void }) {
  const screen = useRef<HTMLElement>(null);
  const [done, setDone] = useState(false);
  const closeSuccess = useCallback((open: boolean) => setDone(open), []);
  const details = review(draft);
  // Only a real conversion (source and amount chosen) is added to the home Activity card.
  function confirm() {
    const cents = Number(draft.amount || 0);
    const live = draft.source && cents ? quote(cents, draft.source, draft.target) : null;
    if (draft.source && live?.received != null) onConfirmed({ id: Date.now(), from: draft.source.ticker, to: draft.target.ticker, paid: cents, received: live.received, at: new Date() });
    setDone(true);
  }
  // 5817:28761 replaces the blurred art of 5799:26118 with the flat Convert background.
  return <section ref={screen} className="screen confirmation-screen" aria-label="Confirm conversion" data-node-id="5817:28761"><StatusBar />
    <header className="confirmation-navigation"><button className="back-button glass-button" aria-label="Back to convert" onClick={() => navigate('convert')}><AssetImage name="back" /></button><button className="cancel-button glass-button" onClick={() => navigate('home')}>Cancel</button></header>
    <div className="confirmation-intro" data-node-id="5817:28779"><ConversionTokens large tokens={[tokenArt[details.from].large, tokenArt[details.to].large]} /><h1>{details.title}</h1></div>
    <dl className="confirmation-details white-card" data-node-id="5817:28772">
      <div><dt>Convert {details.from}</dt><dd><AssetImage name={tokenArt[details.from].small} width={16} />{details.amount}</dd></div>
      <div><dt>Recive {details.to}</dt><dd><AssetImage name={tokenArt[details.to].small} width={16} />{details.received}</dd></div>
      <div><dt>Fees</dt><dd>{details.fees}</dd></div>
      <div><dt>Convertion rate</dt><dd>{details.rate}</dd></div>
      <div><dt>From jar</dt><dd><JarAvatar name={details.account} size={16} />{details.account}</dd></div>
    </dl>
    <div className="confirmation-dock"><div className="dock-spacer" /><div className="confirm-button-container"><button className="confirm-button press" aria-haspopup="dialog" onClick={confirm}>Confirm</button></div><div className="dock-safe-area" /></div>
    <HomeIndicator />
    <SuccessSheet open={done} onOpenChange={closeSuccess} onClosed={() => navigate('home')} paid={details.paid} received={details.got} container={screen} />
  </section>;
}
