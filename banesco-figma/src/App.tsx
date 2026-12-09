import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { accounts, designLinks, movements, payment, profile } from './data';

type Screen = 'home' | 'comprobante';
type Sheet = 'share' | 'qr' | null;
const assets = {
  background: 'ab872.png', chevron: '466e1.svg', arrow: '56c19.svg',
  home: '4ea8d.svg', mobile: 'ac841.svg', cards: '6214c.svg', services: '61d57.svg',
  account: '71924.svg', accountChevron: '81969.svg', send: 'dce64.svg',
  qr: '55b41.svg', more: '26547.svg', profile: '3a8e6.svg', bell: '7a32b.svg',
  signal: 'c75d1.svg', wifi: 'e1380.svg', battery: '292e8.svg',
  share: '54b79.svg', copy: '642d7.svg', success: 'bcc40.svg',
  receiptSignal: 'bd3fa.svg', receiptWifi: '85a21.svg', receiptBattery: '4f997.svg',
};
type Asset = keyof typeof assets;

function Icon({ name, size = 24 }: { name: Asset; size?: number }) {
  return <img className="icon" src={`./assets/${assets[name]}`} alt="" width={size} height={size} draggable={false} />;
}

function StatusBar({ receipt = false }: { receipt?: boolean }) {
  return <div className={`status-bar${receipt ? ' status-bar-receipt' : ''}`} aria-hidden="true">
    <span className="status-time">9:41</span>
    <div className="status-levels">
      <img src={`./assets/${assets[receipt ? 'receiptSignal' : 'signal']}`} alt="" width={receipt ? 19.129 : 19.2} height={receipt ? 12.181 : 12.226} />
      <img src={`./assets/${assets[receipt ? 'receiptWifi' : 'wifi']}`} alt="" width={receipt ? 17.079 : 17.142} height={receipt ? 12.283 : 12.328} />
      <img src={`./assets/${assets[receipt ? 'receiptBattery' : 'battery']}`} alt="" width={receipt ? 27.227 : 27.328} height={receipt ? 12.952 : 13} />
    </div>
  </div>;
}

function Background({ receipt = false }: { receipt?: boolean }) {
  return <div className={`background${receipt ? ' background-receipt' : ''}`} aria-hidden="true">
    <div className="artwork"><img src={`./assets/${assets.background}`} alt="" draggable={false} /></div>
  </div>;
}

function EdgeBlur() { return <div className="edge-blur" aria-hidden="true"><div className="edge-progressive" /><div className="edge-middle" /><div className="edge-deep" /><div className="edge-soft" /></div>; }
function HomeIndicator() { return <div className="home-indicator" aria-hidden="true" />; }

// The Figma Code Connect snippet names this component but provides no import.
// Local implementation of its light appearance, shared by the tab bar.
function LiquidGlassRegularSmall({ children }: { children: ReactNode }) {
  return <div className="liquid-glass">{children}</div>;
}

function QuickAction({ name, label, onClick }: { name: Asset; label: string; onClick: () => void }) {
  return <button className="quick-action" onClick={onClick}>
    <span className="quick-symbol"><Icon name={name} /></span><span>{label}</span>
  </button>;
}

function AccountCard({ account, onClick }: { account: typeof accounts[number]; onClick: () => void }) {
  return <button className="account-card" onClick={onClick}>
    <span className="account-top"><Icon name="account" />
      <span className="account-name"><span><strong>{account.name}</strong> <span>{account.suffix}</span></span><Icon name="accountChevron" size={18} /></span>
    </span>
    <span className="account-bottom"><span>Saldo disponible</span><strong>{account.balance}</strong></span>
  </button>;
}

function MovementRow({ movement, onClick }: { movement: typeof movements[number]; onClick: () => void }) {
  return <button className="movement-row" onClick={onClick}>
    <span className="movement-details"><span className="movement-symbol"><Icon name="arrow" /></span>
      <span className="movement-copy"><strong>{movement.title}</strong><span>{movement.date}</span></span>
    </span>
    <span className={`movement-amount${movement.incoming ? ' incoming' : ''}`}>{movement.amount}</span>
  </button>;
}

function TabBar({ navigate, notify }: { navigate: (screen: Screen) => void; notify: (message: string) => void }) {
  return <nav className="tab-bar" aria-label="Navegación principal"><LiquidGlassRegularSmall>
    <button className="tab selected" aria-current="page" onClick={() => navigate('home')}><Icon name="home" /><span>Home</span></button>
    <button className="tab" onClick={() => navigate('comprobante')}><Icon name="mobile" /><span>Pagomovil</span></button>
    <button className="tab" onClick={() => notify('Tarjetas: pantalla pendiente de diseñar.')}><Icon name="cards" /><span>Tarjetas</span></button>
    <button className="tab" onClick={() => notify('Servicios: pantalla pendiente de diseñar.')}><Icon name="services" /><span>Servicios</span></button>
  </LiquidGlassRegularSmall></nav>;
}

function HomeScreen({ navigate, notify, openQR }: { navigate: (screen: Screen) => void; notify: (message: string) => void; openQR: () => void }) {
  const carousel = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  return <section className="screen home-screen" aria-label="Inicio Banesco" data-node-id="5799:25800">
    <div className="home-scroll" ref={scroll}>
      <header className="home-header">
        <Background /><StatusBar />
        <div className="profile-row">
          <button className="profile-button" onClick={() => notify('Perfil: pantalla pendiente de diseñar.')} aria-label="Ver perfil"><Icon name="profile" /></button>
          <div className="profile-copy"><h1>{profile.name}</h1><p>Última sesión: {profile.lastSession}</p></div>
          <button className="notification-button" onClick={() => notify('No tienes notificaciones nuevas.')} aria-label="Notificaciones"><Icon name="bell" /></button>
        </div>
        <div className="balance"><p>Saldo disponible</p><strong>{profile.available}</strong></div>
        <div className="quick-actions">
          <QuickAction name="send" label="Enviar" onClick={() => navigate('comprobante')} />
          <QuickAction name="qr" label="Mi QR" onClick={openQR} />
          <QuickAction name="more" label="Mas" onClick={() => notify('Podemos agregar más acciones en la siguiente iteración.')} />
        </div>
      </header>
      <section className="accounts-section" aria-labelledby="accounts-heading">
        <h2 id="accounts-heading">Cuentas</h2>
        <p className="total-balance">Saldo total <strong>{profile.total}</strong></p>
        <div className="account-carousel" ref={carousel} tabIndex={0} aria-label="Cuentas. Desliza para ver más cuentas." onKeyDown={event => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault(); carousel.current?.scrollBy({ left: event.key === 'ArrowRight' ? 325 : -325, behavior: 'smooth' });
          }
        }}>
          {accounts.map(account => <AccountCard key={account.id} account={account} onClick={() => notify(`${account.name} ${account.suffix} · ${account.balance}`)} />)}
        </div>
      </section>
      <section className="movements-section" aria-labelledby="movements-heading">
        <div className="section-heading"><h2 id="movements-heading">Movimientos</h2><button aria-label="Ver todos los movimientos" onClick={() => scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: 'smooth' })}><Icon name="chevron" /></button></div>
        <div className="movement-list">{movements.map(movement => <MovementRow key={movement.id} movement={movement} onClick={() => notify(`${movement.title} · ${movement.amount} · ${movement.date}`)} />)}</div>
      </section>
    </div>
    <EdgeBlur /><TabBar navigate={navigate} notify={notify} /><HomeIndicator />
  </section>;
}

function ReceiptDetails() {
  const rows = [['Para', payment.recipient], ['Banco destino', payment.bank], ['Celular', payment.phone], ['Desde', payment.origin], ['Fecha', payment.date]];
  return <dl className="receipt-details">{rows.map(([label, value]) => <div className="detail-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function TransactionScreen({ navigate, onCopy, onShare }: { navigate: (screen: Screen) => void; onCopy: () => void; onShare: () => void }) {
  return <section className="screen transaction-screen" aria-label="Comprobante de operación exitosa" data-node-id="5799:25985">
    <Background receipt /><EdgeBlur /><StatusBar receipt />
    <header className="success-title"><Icon name="success" size={48} /><h1>Operación exitosa</h1></header>
    <article className="receipt-card" aria-label="Resumen de la operación">
      <div className="receipt-amount"><p>Monto enviado</p><h2><span>{payment.currency}</span> {payment.amount}</h2></div>
      <ReceiptDetails />
      <div className="receipt-reference"><div><p>Referencia</p><strong>{payment.reference}</strong></div><button className="copy-reference" aria-label="Copiar referencia" onClick={onCopy}><Icon name="copy" size={19} /></button></div>
    </article>
    <div className="transaction-actions"><button className="primary-button" onClick={onShare}><Icon name="share" size={16} />Compartir comprobante</button><button className="secondary-button" onClick={() => navigate('home')}>Volver al inicio</button></div>
    <HomeIndicator />
  </section>;
}

const receiptText = `COMPROBANTE DE PROTOTIPO · SIN VALIDEZ BANCARIA\n\nMonto enviado: ${payment.currency} ${payment.amount}\nPara: ${payment.recipient}\nBanco destino: ${payment.bank}\nCelular: ${payment.phone}\nDesde: ${payment.origin}\nFecha: ${payment.date}\nReferencia: ${payment.reference}`;

function PrototypeSheet({ sheet, close, notify }: { sheet: Sheet; close: () => void; notify: (message: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canShare = typeof navigator.share === 'function';
  useEffect(() => {
    const el = dialog.current;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (sheet && el && !el.open) el.show();
    if (!sheet && el?.open) el.close();
    return () => { if (sheet) previouslyFocused?.focus(); };
  }, [sheet]);
  const download = () => {
    const url = URL.createObjectURL(new Blob([receiptText], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `comprobante-prototipo-${payment.reference}.txt`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    close(); notify('Comprobante de ejemplo descargado.');
  };
  const share = async () => {
    try {
      if (canShare) await navigator.share({ title: 'Comprobante de prototipo', text: receiptText });
      else { await navigator.clipboard.writeText(receiptText); notify('Comprobante copiado.'); }
      close();
    } catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) notify('No se pudo compartir. Puedes descargar el comprobante.'); }
  };
  return <div className="sheet-overlay" hidden={!sheet} onClick={event => { if (event.target === event.currentTarget) close(); }}><dialog ref={dialog} className="prototype-sheet" aria-modal="true" onCancel={close} onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key === 'Tab') {
      const buttons = dialog.current?.querySelectorAll<HTMLButtonElement>('button');
      if (!buttons?.length) return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }} aria-labelledby="sheet-title">
    <div className="sheet-content"><div className="sheet-handle" /><div className="sheet-title"><h2 id="sheet-title">{sheet === 'qr' ? 'Mi QR' : 'Compartir comprobante'}</h2><button onClick={close} aria-label="Cerrar">×</button></div>
      {sheet === 'qr' ? <div className="qr-preview"><Icon name="qr" size={24} /><h3>{profile.name}</h3><p>El QR personal se incorporará en un próximo paso.</p></div> : <>
        <div className="share-preview"><span className="prototype-label">PROTOTIPO · SIN VALIDEZ BANCARIA</span><p>Monto enviado</p><strong>{payment.currency} {payment.amount}</strong><ReceiptDetails /><div className="share-reference">Referencia <strong>{payment.reference}</strong></div></div>
        <button className="primary-button" onClick={share}>{canShare ? 'Compartir' : 'Copiar comprobante'}</button>
        <button className="secondary-button" onClick={download}>Descargar como texto</button>
      </>}
    </div>
  </dialog></div>;
}

function currentScreen(): Screen { return location.hash === '#comprobante' ? 'comprobante' : 'home'; }

export default function App() {
  const [screen, setScreen] = useState<Screen>(currentScreen);
  const [homeVisit, setHomeVisit] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState('');
  const [actualSize, setActualSize] = useState(false);
  const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clean = new URLSearchParams(location.search).get('embed') === '1';
  const mobile = viewport.width <= 480;
  const scale = actualSize && !mobile ? 1 : Math.min(1, (viewport.width - (mobile ? 0 : 48)) / 375, (viewport.height - (clean || mobile ? 0 : 152)) / 812);
  useEffect(() => {
    const resize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    const route = () => { setScreen(currentScreen()); setSheet(null); setToast(''); };
    window.addEventListener('resize', resize); window.addEventListener('hashchange', route);
    return () => { window.removeEventListener('resize', resize); window.removeEventListener('hashchange', route); clearTimeout(toastTimer.current); };
  }, []);
  useEffect(() => { document.title = `Banesco · ${screen === 'home' ? 'Inicio' : 'Comprobante'} · Prototipo`; }, [screen]);
  function navigate(next: Screen) { setScreen(next); if (next === 'home') setHomeVisit(value => value + 1); setSheet(null); setToast(''); if (location.hash !== `#${next}`) location.hash = next; }
  function notify(message: string) { clearTimeout(toastTimer.current); setToast(message); toastTimer.current = setTimeout(() => setToast(''), 3000); }
  async function copyReference() {
    try { await navigator.clipboard.writeText(payment.reference); notify('Referencia copiada'); }
    catch { notify('El navegador no permitió copiar la referencia.'); }
  }
  return <div className={`prototype-workspace${clean ? ' clean-view' : ''}`}>
    <header className="viewer-toolbar"><div className="viewer-brand"><span className="brand-mark">b.</span><span>Banesco <span className="viewer-label">/ Prototipo</span></span></div>
      <nav className="screen-switcher" aria-label="Pantallas del prototipo"><button aria-pressed={screen === 'home'} onClick={() => navigate('home')}>Inicio</button><button aria-pressed={screen === 'comprobante'} onClick={() => navigate('comprobante')}>Comprobante</button></nav>
      <a className="figma-link" href={designLinks[screen]} target="_blank" rel="noreferrer">Ver Figma <span aria-hidden="true">↗</span></a>
    </header>
    <main className="prototype-stage">
      <div className="phone-viewport" style={{ width: 375 * scale, height: 812 * scale }}>
        <div className="phone" style={{ '--preview-scale': scale } as CSSProperties}>
          <div inert={sheet !== null}>{screen === 'home' ? <HomeScreen key={homeVisit} navigate={navigate} notify={notify} openQR={() => setSheet('qr')} /> : <TransactionScreen navigate={navigate} onCopy={copyReference} onShare={() => setSheet('share')} />}</div>
          {toast ? <div className="toast" role="status">{toast}</div> : null}
          <PrototypeSheet sheet={sheet} close={() => setSheet(null)} notify={notify} />
        </div>
      </div>
    </main>
    <footer className="viewer-footer"><span>375 × 812 <span className="footer-dot">·</span> {screen === 'home' ? 'Inicio' : 'Operación exitosa'}</span><button aria-pressed={actualSize} onClick={() => setActualSize(value => !value)}>{actualSize ? 'Ajustar a ventana' : `${Math.round(scale * 100)}% · Tamaño real`}</button><span>Prototipo interactivo</span></footer>
  </div>;
}
