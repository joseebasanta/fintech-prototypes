import { useRef, useState } from 'react';
import NumberFlow from '@number-flow/react';
import AddMoneySheet from './AddMoneySheet';
import GrowthProjection from './GrowthProjection';
import { apy, startingBalanceCents } from './data';
import { formatCents, yearlyYieldCents } from './money';
import { RollingMoney, fade, roll } from './RollingNumber';
import { AssetImage, GlassButton, HomeIndicator, StatusBar } from './ui';

const rolling = { transformTiming: roll, spinTiming: roll, opacityTiming: fade };

// Home (Figma 5924:923) with the "Add Money" sheet (5909:23702), which is open on arrival.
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

  return <div ref={screen} className="screen home-screen" data-node-id="5924:923">
    <StatusBar />
    <div className="top-row" data-node-id="5924:930">
      <GlassButton size={40} label="Profile" onClick={() => notify('Profile isn’t part of this prototype yet')}><AssetImage name="avatarGlyph" width={27.88} height={22.93} className="avatar-glyph" /></GlassButton>
      <GlassButton size={32} label="Insights" onClick={() => notify('Insights isn’t part of this prototype yet')}><AssetImage name="analytics" width={20} /></GlassButton>
    </div>
    {/* Tapping the balance opens the sheet too. */}
    <button type="button" className="balance" data-node-id="5924:926" aria-label={`Current balance ${formatCents(balance)}. Add money`} onClick={() => setOpen(true)}>
      <span className="balance-label">Current balance</span>
      <span className="balance-amount" aria-hidden="true">
        <NumberFlow className="balance-dollars" value={Math.floor(balance / 100)} prefix="$" suffix="." locales="en-US" {...rolling} willChange />
        <NumberFlow className="balance-cents" value={balance % 100} format={{ minimumIntegerDigits: 2 }} locales="en-US" {...rolling} willChange />
      </span>
      <span className="balance-earning">Earning {(apy * 100).toFixed(2)}% · <RollingMoney cents={yearlyYieldCents(balance)} /> / year</span>
    </button>
    <GrowthProjection balanceCents={balance} lastDeposit={lastDeposit} />
    <button type="button" className="add-continue home-add" data-node-id="5924:972" onClick={() => setOpen(true)}>Add Money</button>
    <HomeIndicator />
    <AddMoneySheet open={open} onOpenChange={setOpen} onSettled={settle} container={screen}
      onContinue={cents => { pending.current = cents; setOpen(false); }} />
    {toast ? <div className="toast" role="status">{toast}</div> : null}
  </div>;
}
