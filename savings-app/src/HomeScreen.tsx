import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import NumberFlow from '@number-flow/react';
import AddMoneySheet from './AddMoneySheet';
import GrowthProjection from './GrowthProjection';
import { apy, startingBalanceCents } from './data';
import { formatCents, yearlyYieldCents } from './money';
import { RollingMoney, fade, roll } from './RollingNumber';
import { AssetImage, GlassButton, HomeIndicator, StatusBar } from './ui';

// After a deposit one thing leads: the big balance, which starts rolling as the sheet leaves. The projection
// answers a beat later (its delay is in GrowthProjection), the message comes last, and nothing else moves.
const balanceAfter = 220; // ms from the Continue tap
const messageAfter = 160; // ms from the balance
// The Add Money button sits right behind Continue: for this long it takes a tap as the second half of a double tap.
const doubleTap = 400; // ms from the Continue tap

type Timer = ReturnType<typeof setTimeout>;
const rolling = { transformTiming: roll, spinTiming: roll, opacityTiming: fade };

// Home (Figma 5924:923) with the "Add Money" sheet (5909:23702), which is open on arrival.
export default function HomeScreen() {
  const screen = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null); // the Add Money button at first, then whichever button opened the sheet
  const [balance, setBalance] = useState(startingBalanceCents);
  const [open, setOpen] = useState(true);
  const [beforeDeposit, setBeforeDeposit] = useState<number | null>(null); // the balance just before the last deposit
  const pending = useRef(0), confirmedAt = useRef(-Infinity), depositTimer = useRef<Timer>(undefined);
  // The message stays mounted, so it can leave the way it came and a new one can catch it halfway.
  const [message, setMessage] = useState({ text: '', success: false, shown: false });
  const messageTimer = useRef<Timer>(undefined);
  const hide = () => { clearTimeout(messageTimer.current); setMessage(current => ({ ...current, shown: false })); };
  const notify = (text: string, success = false) => { clearTimeout(messageTimer.current); setMessage({ text, success, shown: true }); messageTimer.current = setTimeout(hide, 3200); };
  useEffect(() => () => { clearTimeout(depositTimer.current); clearTimeout(messageTimer.current); }, []);

  // Phone browsers tint their bars with this colour: white, or white under the sheet's backdrop.
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', open ? '#aaacb1' : '#ffffff'); }, [open]);

  const deposit = () => {
    clearTimeout(depositTimer.current);
    const cents = pending.current; pending.current = 0;
    if (!cents) return;
    setBeforeDeposit(balance);
    setBalance(balance + cents);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => notify(`Added ${formatCents(cents)} to your balance`, true), messageAfter);
  };
  // Reopening mid-sequence: the deposit lands at once and the message gets out of the sheet's way.
  const changeOpen = (next: boolean) => { if (next) { deposit(); hide(); } setOpen(next); };
  const openSheet = (event: MouseEvent<HTMLButtonElement>) => { opener.current = event.currentTarget; changeOpen(true); };
  const confirm = (cents: number) => {
    if (!open) return; // a second tap while the sheet is leaving
    confirmedAt.current = performance.now(); pending.current = cents; setOpen(false);
    depositTimer.current = setTimeout(deposit, balanceAfter);
  };

  return <div ref={screen} className="screen home-screen" data-node-id="5924:923">
    <StatusBar />
    <div className="top-row" data-node-id="5924:930">
      <GlassButton size={40} label="Profile" onClick={() => notify('Profile isn’t part of this prototype yet')}><AssetImage name="avatarGlyph" width={27.88} height={22.93} className="avatar-glyph" /></GlassButton>
      <GlassButton size={32} label="Insights" onClick={() => notify('Insights isn’t part of this prototype yet')}><AssetImage name="analytics" width={20} /></GlassButton>
    </div>
    {/* Tapping the balance opens the sheet too. */}
    <button type="button" className="balance" data-node-id="5924:926" aria-label={`Current balance ${formatCents(balance)}. Add money`} onClick={openSheet}>
      <span className="balance-label">Current balance</span>
      <span className="balance-amount" aria-hidden="true">
        <NumberFlow className="balance-dollars" value={Math.floor(balance / 100)} prefix="$" suffix="." locales="en-US" {...rolling} willChange />
        <NumberFlow className="balance-cents" value={balance % 100} format={{ minimumIntegerDigits: 2 }} locales="en-US" {...rolling} willChange />
      </span>
      <span className="balance-earning">Earning {(apy * 100).toFixed(2)}% · <RollingMoney cents={yearlyYieldCents(balance)} /> / year</span>
    </button>
    <GrowthProjection balanceCents={balance} beforeDeposit={beforeDeposit} />
    <button ref={opener} type="button" className="add-continue home-add" data-node-id="5924:972" onClick={event => { if (performance.now() - confirmedAt.current > doubleTap) openSheet(event); }}>Add Money</button>
    <HomeIndicator />
    <AddMoneySheet open={open} onOpenChange={changeOpen} onContinue={confirm} container={screen} opener={opener} />
    <div className="toast" role="status" data-success={message.success || undefined} data-shown={message.shown || undefined}>
      {message.success ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="8" /><path d="M4.75 8.25 7 10.5l4.25-4.75" /></svg> : null}
      {message.text}
    </div>
  </div>;
}
