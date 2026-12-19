import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import HomeScreen from './HomeScreen';
import ConfirmationScreen from './ConfirmationScreen';
import ConvertScreen from './ConvertScreen';
import { emptyDraft } from './conversion';
import type { ConversionRecord } from './conversion';
import { dataMode, dataModes, designLinks } from './data';
import type { DataMode } from './data';
import { screenFromHash, screens } from './navigation';
import { HomeIndicator, StatusBar } from './ui';
import type { Screen } from './navigation';

// Screen changes push like iOS: the deeper screen slides in over the shallower one from the
// right, which shifts a little left and dims; going back reverses it. Depth is flow order.
const depth = (screen: Screen) => (Object.keys(screens) as Screen[]).indexOf(screen);
const pushMs = 450;

// iPhone 17 bezel (public/assets/bezel/iphone-17.png, 450 × 920). Its transparent opening is
// 402 × 874 at (24, 23) with ~62px corners; the screen box is 1px larger on every side so the
// bezel's black edge covers the seam. The 375 × 812 prototype is scaled to the opening's height
// (≈1.079) and centred; the ~0.3px it overflows sideways hides under the bezel.
const bezel = { width: 450, height: 920, screen: { x: 23, y: 22, width: 404, height: 876, radius: 63 } };
const bezelScale = bezel.screen.height / 812;

// break-ui: dev-only switch between the demo data and the stress fixtures in data.ts.
const dataLabels: Record<DataMode, string> = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One' };
function DataToggle() {
  const pick = (mode: DataMode) => { const url = new URL(location.href); if (mode === 'demo') url.searchParams.delete('data'); else url.searchParams.set('data', mode); location.href = url.toString(); };
  return <div className="data-toggle" role="group" aria-label="Test data">{dataModes.map(mode => <button key={mode} aria-pressed={dataMode === mode} onClick={() => pick(mode)}>{dataLabels[mode]}</button>)}</div>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(screenFromHash);
  const [homeVisit, setHomeVisit] = useState(0);
  const [toast, setToast] = useState('');
  const [draft, setDraft] = useState(emptyDraft);
  // The screen being left stays mounted (inert) until the push finishes.
  const [leaving, setLeaving] = useState<Screen | null>(null);
  const shown = useRef(screen);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [conversions, setConversions] = useState<ConversionRecord[]>([]);
  const [actualSize, setActualSize] = useState(false);
  // ?frame=1 shows the prototype inside the iPhone 17 bezel; the toggle keeps the URL in sync.
  const [framed, setFramed] = useState(() => new URLSearchParams(location.search).get('frame') === '1');
  const [viewport, setViewport] = useState({ width: innerWidth, height: innerHeight });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clean = new URLSearchParams(location.search).get('embed') === '1';
  const mobile = viewport.width <= 480;
  const outer = framed ? { width: bezel.width, height: bezel.height } : { width: 375, height: 812 };
  // The bare screen fills the window in embed/phone view; the framed device keeps a 24px margin so its edges and shadow show.
  const margin = framed ? 48 : 0;
  const scale = actualSize && !mobile ? 1 : Math.min(1, (viewport.width - (mobile ? margin : 48)) / outer.width, (viewport.height - (clean || mobile ? margin : 152)) / outer.height);
  function toggleFrame() {
    const next = !framed; setFramed(next);
    const url = new URL(location.href); if (next) url.searchParams.set('frame', '1'); else url.searchParams.delete('frame');
    history.replaceState(null, '', url);
  }
  useEffect(() => {
    const resize = () => setViewport({ width: innerWidth, height: innerHeight });
    const route = () => { const next = screenFromHash(); show(next); setToast(''); };
    addEventListener('resize', resize); addEventListener('hashchange', route);
    return () => { removeEventListener('resize', resize); removeEventListener('hashchange', route); clearTimeout(toastTimer.current); clearTimeout(leaveTimer.current); };
  }, []);
  useEffect(() => { document.title = `Fintech · ${screens[screen].title} · Prototype`; }, [screen]);
  // A second navigation mid-push retargets: the layer that is moving keeps its key, so its
  // transition turns around from where it is; a layer that was already underneath just goes.
  function show(next: Screen) {
    const previous = shown.current;
    if (previous === next) return;
    // Leaving home starts a new Convert. Resetting here, not on the way home, keeps the screen
    // that slides away showing what it showed.
    if (previous === 'home') setDraft(emptyDraft);
    shown.current = next; setScreen(next); setLeaving(previous);
    clearTimeout(leaveTimer.current); leaveTimer.current = setTimeout(() => setLeaving(null), pushMs + 250); // fallback; transitionend normally ends it
  }
  function navigate(next: Screen) { show(next); setToast(''); if (next === 'home') setHomeVisit(value => value + 1); if (location.hash !== `#${next}`) location.hash = next; }
  function notify(message: string) { clearTimeout(toastTimer.current); setToast(message); toastTimer.current = setTimeout(() => setToast(''), 3200); }
  const pushing = leaving !== null && leaving !== screen;
  return <div className={`prototype-workspace${clean ? ' clean-view' : ''}`}>
    <header className="viewer-toolbar"><div className="viewer-brand"><span className="brand-mark">f.</span><span>Fintech <span className="viewer-label">/ Prototipo</span></span></div><nav className="screen-switcher" aria-label="Pantallas del prototipo">{(Object.keys(screens) as Screen[]).map(key => <button key={key} aria-pressed={screen === key} onClick={() => navigate(key)}>{screens[key].title}</button>)}</nav><a className="figma-link" href={designLinks[screen]} target="_blank" rel="noreferrer">Ver Figma <span aria-hidden="true">↗</span></a></header>
    <main className="prototype-stage"><div className={`phone-viewport${framed ? ' is-framed' : ''}`} style={{ width: outer.width * scale, height: outer.height * scale }}>
      {/* Same wrappers framed or not, so switching the frame never remounts the app. */}
      <div className="device" style={framed ? { '--device-scale': scale } as CSSProperties : undefined}><div className="device-screen" style={framed ? { left: bezel.screen.x, top: bezel.screen.y, width: bezel.screen.width, height: bezel.screen.height, borderRadius: bezel.screen.radius } : undefined}>
      <div className={`phone${pushing ? ' is-pushing' : ''}`} style={{ '--preview-scale': framed ? bezelScale : scale, ...(framed ? { left: (bezel.screen.width - 375 * bezelScale) / 2 } : {}) } as CSSProperties}>
      {(leaving && leaving !== screen ? [leaving, screen] : [screen]).sort((a, b) => depth(a) - depth(b)).map(name => {
        const current = name === screen;
        const place = current ? 'current' : depth(name) > depth(screen) ? 'away' : 'below';
        const from = current && leaving && leaving !== screen ? (depth(screen) > depth(leaving) ? 'away' : 'below') : undefined;
        return <div key={name} className="screen-layer" data-place={place} data-from={from} inert={!current} onTransitionEnd={event => {
          // The push ends when the incoming screen has settled, so the fixed chrome hands back exactly in place.
          if (current && event.target === event.currentTarget && !event.pseudoElement && (event.propertyName === 'transform' || event.propertyName === 'opacity')) { clearTimeout(leaveTimer.current); setLeaving(null); }
        }}>
          {name === 'home' ? <HomeScreen key={homeVisit} navigate={navigate} notify={notify} conversions={conversions} /> : name === 'convert' ? <ConvertScreen navigate={navigate} notify={notify} draft={draft} onDraftChange={setDraft} /> : <ConfirmationScreen navigate={navigate} notify={notify} draft={draft} onConfirmed={record => setConversions(list => [record, ...list])} />}
        </div>;
      })}
      {/* Like iOS, the status bar and home indicator stay put while screens push: each screen's
          own copy hides and this one sits above both layers until the push ends. */}
      {pushing ? <div className="push-chrome"><StatusBar /><HomeIndicator /></div> : null}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div></div>
      {framed ? <img className="device-bezel" src="./assets/bezel/iphone-17.png" alt="" width={bezel.width} height={bezel.height} draggable={false} /> : null}
    </div></div></main>
    {import.meta.env.DEV && !clean ? <DataToggle /> : null}
    <footer className="viewer-footer"><span className="footer-group"><span>{framed ? 'iPhone 17' : '375 × 812'} <span className="footer-dot">·</span> {screens[screen].title}</span><button aria-pressed={actualSize} onClick={() => setActualSize(value => !value)}>{actualSize ? 'Ajustar a ventana' : `${Math.round(scale * 100)}% · Tamaño real`}</button></span><button aria-pressed={framed} onClick={toggleFrame}>{framed ? 'Quitar marco iPhone' : 'Marco iPhone'}</button></footer>
  </div>;
}
