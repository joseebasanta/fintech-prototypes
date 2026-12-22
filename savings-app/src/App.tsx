import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import HomeScreen from './HomeScreen';
import { designLink } from './data';

// iPhone 17 bezel (public/assets/bezel/iphone-17.png, 450 × 920), same geometry as the fintech-app
// prototype: the 375 × 812 screen is scaled to the 402 × 874 opening and clipped to its corners.
const bezel = { width: 450, height: 920, screen: { x: 23, y: 22, width: 404, height: 876, radius: 63 } };
const bezelScale = bezel.screen.height / 812;

// On a real phone the prototype is the app: it fills the screen, and the phone's own status bar and home indicator
// replace the drawn ones. ?embed=1 always shows the frame as designed.
const onPhone = () => matchMedia('(hover: none) and (pointer: coarse)').matches && innerWidth <= 480;
const inset = (side: 'top' | 'bottom') => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--safe-${side}`)) || 0;
function phoneLayout({ width, height }: { width: number; height: number }) {
  const top = inset('top'), bottom = Math.max(16, inset('bottom'));
  // As wide as the phone, up to 10% larger than designed, or smaller when the 712px of content wouldn't fit the height.
  const scale = Math.min(width / 375, 1.1, (height - top - bottom) / 712);
  return { '--preview-scale': scale, '--zoom': scale, '--width': `${width / scale}px`, '--height': `${height / scale}px`, '--bleed': `${(width / scale - 375) / 2}px`, '--safe': `${top / scale}px`, '--bottom': `${bottom / scale}px` } as CSSProperties;
}

export default function App() {
  const [actualSize, setActualSize] = useState(false);
  const [frame, setFrame] = useState(() => new URLSearchParams(location.search).get('frame') === '1');
  const [viewport, setViewport] = useState({ width: innerWidth, height: innerHeight });
  const clean = new URLSearchParams(location.search).get('embed') === '1';
  const phone = !clean && onPhone(), framed = frame && !phone; // no bezel around an app that is already in a phone
  const mobile = viewport.width <= 480;
  const outer = framed ? { width: bezel.width, height: bezel.height } : { width: 375, height: 812 };
  const margin = framed ? 48 : 0;
  const scale = actualSize && !mobile ? 1 : Math.min(1, (viewport.width - (mobile ? margin : 48)) / outer.width, (viewport.height - (clean || mobile ? margin : 152)) / outer.height);
  useEffect(() => {
    const resize = () => setViewport({ width: innerWidth, height: innerHeight });
    addEventListener('resize', resize);
    return () => removeEventListener('resize', resize);
  }, []);
  function toggleFrame() {
    const next = !frame; setFrame(next);
    const url = new URL(location.href); if (next) url.searchParams.set('frame', '1'); else url.searchParams.delete('frame');
    history.replaceState(null, '', url);
  }
  return <div className={`prototype-workspace${clean ? ' clean-view' : ''}${phone ? ' on-phone' : ''}`}>
    <header className="viewer-toolbar"><div className="viewer-brand"><span className="brand-mark">s.</span><span>Savings <span className="viewer-label">/ Prototipo</span></span></div><a className="figma-link" href={designLink} target="_blank" rel="noreferrer">Ver Figma <span aria-hidden="true">↗</span></a></header>
    <main className="prototype-stage"><div className={`phone-viewport${framed ? ' is-framed' : ''}`} style={phone ? undefined : { width: outer.width * scale, height: outer.height * scale }}>
      {/* Same wrappers framed or not, so switching the frame never remounts the app. */}
      <div className="device" style={framed ? { '--device-scale': scale } as CSSProperties : undefined}><div className="device-screen" style={framed ? { left: bezel.screen.x, top: bezel.screen.y, width: bezel.screen.width, height: bezel.screen.height, borderRadius: bezel.screen.radius } : undefined}>
        <div className="phone" style={phone ? phoneLayout(viewport) : { '--preview-scale': framed ? bezelScale : scale, '--zoom': framed ? scale * bezelScale : scale, ...(framed ? { left: (bezel.screen.width - 375 * bezelScale) / 2 } : {}) } as CSSProperties}>
          <HomeScreen />
        </div>
      </div>
        {/* Inside .device, so the bezel scales together with the screen. */}
        {framed ? <img className="device-bezel" src="./assets/bezel/iphone-17.png" alt="" width={bezel.width} height={bezel.height} draggable={false} /> : null}
      </div>
    </div></main>
    <footer className="viewer-footer"><span className="footer-group"><span>{framed ? 'iPhone 17' : '375 × 812'} <span className="footer-dot">·</span> Home · Add Money</span><button aria-pressed={actualSize} onClick={() => setActualSize(value => !value)}>{actualSize ? 'Ajustar a ventana' : `${Math.round(scale * 100)}% · Tamaño real`}</button></span><button aria-pressed={framed} onClick={toggleFrame}>{framed ? 'Quitar marco iPhone' : 'Marco iPhone'}</button></footer>
  </div>;
}
