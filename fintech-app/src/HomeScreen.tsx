import { Fragment, useRef } from 'react';
import { wallet, pots } from './data';
import { activityTime, money, tokenArt } from './conversion';
import type { ConversionRecord } from './conversion';
import type { Navigation, Notify } from './navigation';
import { AssetImage, Background, ConversionTokens, EdgeBlur, HomeIndicator, JarAvatar, LiquidGlassRegularSmall, StatusBar } from './ui';
import type { Asset } from './ui';
import ChromeCard from './ChromeCard';

function WalletCard({ navigate, notify }: { navigate: Navigation; notify: Notify }) {
  const actions: { label: string; icon: Asset; onClick: () => void }[] = [
    { label: 'Send', icon: 'send', onClick: () => notify('The send flow will be added when its screens are ready.') },
    { label: 'Receive', icon: 'receive', onClick: () => notify('The receive flow will be added when its screens are ready.') },
    { label: 'Deposit', icon: 'deposit', onClick: () => notify('The deposit flow will be added when its screens are ready.') },
    { label: 'Convert', icon: 'convert', onClick: () => navigate('convert') },
  ];
  return <section className="wallet-card" aria-label="Account balance" data-node-id="5799:26097"><div className="balance-row"><div><p>Total Balance</p><h1>{wallet.balance}<span>{wallet.cents}</span></h1></div><button className="currency-select" aria-label="Currency: US dollars" onClick={() => notify('US dollars · USD')}><AssetImage name="flag" width={16} /><AssetImage name="chevron" width={20} /></button></div>
    <div className="quick-actions">{actions.map(action => <button key={action.label} className="quick-action" onClick={action.onClick}><AssetImage name={action.icon} /><span>{action.label}</span></button>)}</div>
  </section>;
}

// A conversion confirmed in this session sits on top; the card keeps showing two rows.
// One made in the last few seconds (just back from the success sheet) slides in once.
function ConversionRow({ record, notify }: { record: ConversionRecord; notify: Notify }) {
  const title = `${record.from} → ${record.to}`;
  const fresh = Date.now() - record.at.getTime() < 6000;
  return <button className={`activity-row exchange-row${fresh ? ' is-new' : ''}`} onClick={() => notify(`${title} · ${activityTime(record.at)}`)}><span className="activity-label"><ConversionTokens tokens={[tokenArt[record.from].activity, tokenArt[record.to].activity]} /><span className="activity-copy"><strong>{title}</strong><span>{activityTime(record.at)}</span></span></span><span className="activity-amount"><strong>+{money('', record.received)} {record.to}</strong><span>-{money('', record.paid)} {record.from}</span></span></button>;
}

function ActivityCard({ notify, viewAll, conversions }: { notify: Notify; viewAll: () => void; conversions: ConversionRecord[] }) {
  const rows = [
    ...conversions.map(record => <ConversionRow key={record.id} record={record} notify={notify} />),
    <Fragment key="sample-exchange"><button className="activity-row exchange-row" onClick={() => notify('USDC → USDT · Today, 20:34')}><span className="activity-label"><ConversionTokens /><span className="activity-copy"><strong>USDC → USDT</strong><span>Today, 20:34</span></span></span><span className="activity-amount"><strong>+100.34 USDT</strong><span>-99.52 USDC</span></span></button></Fragment>,
    <Fragment key="sample-apple"><button className="activity-row apple-row" onClick={() => notify('Money added via Apple Pay · $250.00')}><span className="activity-label"><span className="apple-symbol"><span className="apple-circle"><AssetImage name="apple" width={20} /></span><AssetImage name="added" width={23.75} height={23.75} className="added-status" /></span><span className="activity-copy"><strong>Money added via Apple Pay</strong><span>10 Apr, 19:42</span></span></span><span className="activity-amount"><strong>$250.00</strong></span></button></Fragment>,
  ].slice(0, 2);
  return <section className="activity-card white-card" aria-labelledby="activity-title" data-node-id="5799:26075"><div className="section-heading"><h2 id="activity-title">Activity</h2><button className="text-button" onClick={viewAll}>See all</button></div>
    <div className="activity-list">{rows}</div>
  </section>;
}

function PotTile({ pot, notify }: { pot: typeof pots[number]; notify: Notify }) {
  return <button className="pot-tile" onClick={() => notify(`${pot.name} · ${pot.balance}`)}><span className="pot-heading"><span className="pot-symbol"><JarAvatar name={pot.name} size={24} /></span><span>{pot.name}</span></span><span className="pot-balance">{'apy' in pot ? <span className="pot-apy">{pot.apy}</span> : null}<strong>{pot.balance}</strong></span></button>;
}

export default function HomeScreen({ navigate, notify, conversions }: { navigate: Navigation; notify: Notify; conversions: ConversionRecord[] }) {
  const scroll = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLElement>(null);
  // The status bar stays put while the list scrolls; a soft blur fades in behind it once content passes under.
  const onScroll = () => { const el = scroll.current, host = screen.current; if (el && host) host.dataset.scrolled = String(el.scrollTop > 2); };
  const activity = useRef<HTMLDivElement>(null);
  const viewActivity = () => { activity.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return <section ref={screen} className="screen home-screen" aria-label="Fintech home" data-node-id="5799:26052"><Background />
    <div className="home-scroll" ref={scroll} onScroll={onScroll}><div className="home-header"><div className="top-navigation"><button className="profile-button glass-button" aria-label="Profile" onClick={() => notify('Profile · JB')}>{wallet.initials}</button><button className="notification-button glass-button" aria-label="Notifications" onClick={() => notify('No new notifications.')}><AssetImage name="bell" /></button></div></div>
      <div className="wallet-stack"><ChromeCard notify={notify} /><WalletCard navigate={navigate} notify={notify} /></div>
      <div ref={activity} className="activity-anchor"><ActivityCard notify={notify} viewAll={viewActivity} conversions={conversions} /></div>
      <section className="pots-card white-card" aria-labelledby="pots-title" data-node-id="5799:26056"><div className="section-heading"><h2 id="pots-title">Accounts</h2><button aria-label="More account options" onClick={() => notify('More account options will be added in a future iteration.')}><AssetImage name="more" /></button></div><div className="pot-grid">{pots.map(pot => <PotTile key={pot.id} pot={pot} notify={notify} />)}<button className="pot-tile add-pot" aria-label="Add account" onClick={() => notify('The new account screen has not been designed yet.')}><AssetImage name="addPot" width={28} /></button></div></section>
    </div>
    <div className="home-top-edge" aria-hidden="true" /><StatusBar />
    <EdgeBlur /><nav className="tab-bar" aria-label="Main navigation"><LiquidGlassRegularSmall>
      <button className="tab selected" aria-current="page" onClick={() => scroll.current?.scrollTo({ top: 0, behavior: 'smooth' })}><AssetImage name="home" /><span>Home</span></button>
      <button className="tab" onClick={() => notify('The cards screen will be added in a future iteration.')}><AssetImage name="cards" /><span>Cards</span></button>
      <button className="tab" onClick={() => navigate('convert')}><AssetImage name="exchange" /><span>Exchange</span></button>
      <button className="tab" onClick={viewActivity}><AssetImage name="activity" /><span>Activity</span></button>
    </LiquidGlassRegularSmall></nav><HomeIndicator />
  </section>;
}
