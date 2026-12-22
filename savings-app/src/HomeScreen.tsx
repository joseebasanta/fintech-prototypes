import { useRef, useState } from 'react';
import NumberFlow from '@number-flow/react';
import AddMoneySheet from './AddMoneySheet';
import GrowthProjection from './GrowthProjection';
import { apy, startingBalanceCents } from './data';
import { formatCents, yearlyYieldCents } from './money';
import { RollingMoney, fade, roll } from './RollingNumber';
import { AssetImage, GlassButton, HomeIndicator, StatusBar } from './ui';

const rolling = { transformTiming: roll, spinTiming: roll, opacityTiming: fade };

// Home with the "Add Money" sheet (Figma 5909:23681). The sheet is open on arrival, as in the frame.
export default function HomeScreen() {
  const screen = useRef<HTMLDivElement>(null);
  const [balance, setBalance] = useState(startingBalanceCents);
  const [open, setOpen] = useState(true);
  const [lastDeposit, setLastDeposit] = useState<{ cents: number; before: number } | null>(null);
  const pending = useRef(0);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify = (message: string) => { clearTimeout(toastTimer.current); setToast(message); toastTimer.current = setTimeout(() => setToast(''), 3200); };

  // The deposit lands once the sheet is down, so the balance rolls where it can be seen.
  const settle = (isOpen: boolean) => {
    if (isOpen || !pending.current) return;
    const cents = pending.current; pending.current = 0;
    setLastDeposit({ cents, before: balance });
    setBalance(value => value + cents);
    notify(`Added ${formatCents(cents)} to your balance`);
  };

  return <div ref={screen} className="screen home-screen" data-node-id="5909:23681">
    <StatusBar />
    <div className="top-row" data-node-id="5909:23834">
      <GlassButton size={40} label="Profile" onClick={() => notify('Profile isn’t part of this prototype yet')}><AssetImage name="avatarGlyph" width={27.88} height={22.93} className="avatar-glyph" /></GlassButton>
      <GlassButton size={32} label="Insights" onClick={() => notify('Insights isn’t part of this prototype yet')}><AssetImage name="analytics" width={20} /></GlassButton>
    </div>
    {/* The frame has no "Add" button: tapping the balance opens the sheet again. */}
    <button type="button" className="balance" data-node-id="5909:23833" aria-label={`Current balance ${formatCents(balance)}. Add money`} onClick={() => setOpen(true)}>
      <span className="balance-label">Current balance</span>
      <span className="balance-amount" aria-hidden="true">
        <NumberFlow className="balance-dollars" value={Math.floor(balance / 100)} prefix="$" suffix="." locales="en-US" {...rolling} willChange />
        <NumberFlow className="balance-cents" value={balance % 100} format={{ minimumIntegerDigits: 2 }} locales="en-US" {...rolling} willChange />
      </span>
      <span className="balance-earning">Earning {(apy * 100).toFixed(2)}% · <RollingMoney cents={yearlyYieldCents(balance)} /> / year</span>
    </button>
    <GrowthProjection balanceCents={balance} lastDeposit={lastDeposit} />
    {/* Not in the Figma frame: an explicit way back into the sheet now that the screen has content. */}
    <button type="button" className="add-continue home-add" onClick={() => setOpen(true)}>Add Money</button>
    <HomeIndicator />
    <AddMoneySheet open={open} onOpenChange={setOpen} onSettled={settle} container={screen}
      onContinue={cents => { pending.current = cents; setOpen(false); }} />
    {toast ? <div className="toast" role="status">{toast}</div> : null}
  </div>;
}
