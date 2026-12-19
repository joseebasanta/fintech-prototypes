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
import type { Screen } from './navigation';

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
  const [conversions, setConversions] = useState<ConversionRecord[]>([]);
  const [actualSize, setActualSize] = useState(false);
  const [viewport, setViewport] = useState({ width: innerWidth, height: innerHeight });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clean = new URLSearchParams(location.search).get('embed') === '1';
  const mobile = viewport.width <= 480;
  const scale = actualSize && !mobile ? 1 : Math.min(1, (viewport.width - (mobile ? 0 : 48)) / 375, (viewport.height - (clean || mobile ? 0 : 152)) / 812);
  useEffect(() => {
    const resize = () => setViewport({ width: innerWidth, height: innerHeight });
    const route = () => { const next = screenFromHash(); setScreen(next); setToast(''); if (next === 'home') setDraft(emptyDraft); };
    addEventListener('resize', resize); addEventListener('hashchange', route);
    return () => { removeEventListener('resize', resize); removeEventListener('hashchange', route); clearTimeout(toastTimer.current); };
  }, []);
  useEffect(() => { document.title = `Fintech · ${screens[screen].title} · Prototype`; }, [screen]);
  function navigate(next: Screen) { setScreen(next); setToast(''); if (next === 'home') { setHomeVisit(value => value + 1); setDraft(emptyDraft); } if (location.hash !== `#${next}`) location.hash = next; }
  function notify(message: string) { clearTimeout(toastTimer.current); setToast(message); toastTimer.current = setTimeout(() => setToast(''), 3200); }
  return <div className={`prototype-workspace${clean ? ' clean-view' : ''}`}>
    <header className="viewer-toolbar"><div className="viewer-brand"><span className="brand-mark">f.</span><span>Fintech <span className="viewer-label">/ Prototipo</span></span></div><nav className="screen-switcher" aria-label="Pantallas del prototipo">{(Object.keys(screens) as Screen[]).map(key => <button key={key} aria-pressed={screen === key} onClick={() => navigate(key)}>{screens[key].title}</button>)}</nav><a className="figma-link" href={designLinks[screen]} target="_blank" rel="noreferrer">Ver Figma <span aria-hidden="true">↗</span></a></header>
    <main className="prototype-stage"><div className="phone-viewport" style={{ width: 375 * scale, height: 812 * scale }}><div className="phone" style={{ '--preview-scale': scale } as CSSProperties}>
      {screen === 'home' ? <HomeScreen key={homeVisit} navigate={navigate} notify={notify} conversions={conversions} /> : screen === 'convert' ? <ConvertScreen navigate={navigate} notify={notify} draft={draft} onDraftChange={setDraft} /> : <ConfirmationScreen navigate={navigate} notify={notify} draft={draft} onConfirmed={record => setConversions(list => [record, ...list])} />}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div></div></main>
    {import.meta.env.DEV && !clean ? <DataToggle /> : null}
    <footer className="viewer-footer"><span>375 × 812 <span className="footer-dot">·</span> {screens[screen].title}</span><button aria-pressed={actualSize} onClick={() => setActualSize(value => !value)}>{actualSize ? 'Ajustar a ventana' : `${Math.round(scale * 100)}% · Tamaño real`}</button><span>Prototipo interactivo</span></footer>
  </div>;
}
