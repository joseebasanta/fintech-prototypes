import { exchange } from './data';
import type { Navigation, Notify } from './navigation';
import { AssetImage, Avatar, ConversionTokens, HomeIndicator, StatusBar } from './ui';

export default function ConfirmationScreen({ navigate, notify }: { navigate: Navigation; notify: Notify }) {
  // 5817:28761 replaces the blurred art of 5799:26118 with the flat Convert background.
  return <section className="screen confirmation-screen" aria-label="Confirm conversion" data-node-id="5817:28761"><StatusBar />
    <header className="confirmation-navigation"><button className="back-button glass-button" aria-label="Back to convert" onClick={() => navigate('convert')}><AssetImage name="back" /></button><button className="cancel-button glass-button" onClick={() => navigate('home')}>Cancel</button></header>
    <div className="confirmation-intro" data-node-id="5799:26136"><ConversionTokens large /><h1>{exchange.title}</h1></div>
    <dl className="confirmation-details white-card" data-node-id="5799:26129">
      <div><dt>{exchange.fromLabel}</dt><dd><AssetImage name="smallUsdc" width={16} />{exchange.from}</dd></div>
      <div><dt>{exchange.toLabel}</dt><dd><AssetImage name="smallUsdt" width={16} />{exchange.to}</dd></div>
      <div><dt>Fees</dt><dd>{exchange.fees}</dd></div>
      <div><dt>Convertion rate</dt><dd>{exchange.rate}</dd></div>
      <div><dt>From account</dt><dd><Avatar size={16} />{exchange.account}</dd></div>
    </dl>
    <div className="confirmation-dock"><div className="dock-spacer" /><div className="confirm-button-container"><button className="confirm-button" onClick={() => notify('Prototype preview. The next step will be added when its design is ready.')}>Confirm</button></div><div className="dock-safe-area" /></div>
    <HomeIndicator />
  </section>;
}
