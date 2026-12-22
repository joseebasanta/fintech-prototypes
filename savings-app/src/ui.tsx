import type { ReactNode } from 'react';

// Downloaded from the Figma frames (nodes 5924:923 and 5909:23681); each keeps its own root width and height.
export const assets = {
  signal: 'signal.svg', wifi: 'wifi.svg', battery: 'battery.svg',
  avatarGlyph: 'avatar-glyph.svg', analytics: 'analytics.svg',
  close: 'close.svg', divider: 'divider.svg',
  balance: 'balance.svg', interest: 'interest.svg',
} as const;
export type Asset = keyof typeof assets;

export function AssetImage({ name, width = 24, height = width, className = '' }: { name: Asset; width?: number; height?: number; className?: string }) {
  return <img className={`asset ${className}`.trim()} src={`./assets/${assets[name]}`} alt="" width={width} height={height} draggable={false} />;
}
export function StatusBar() {
  return <div className="status-bar" aria-hidden="true" data-node-id="5909:23683"><span>9:41</span><div className="status-levels"><AssetImage name="signal" width={19.2} height={12.226} /><AssetImage name="wifi" width={17.142} height={12.328} /><AssetImage name="battery" width={27.328} height={13} /></div></div>;
}
export function HomeIndicator() { return <div className="home-indicator" aria-hidden="true" data-node-id="5909:23682" />; }

// "Liquid Glass - Regular - Small": a round glass button; its layers are drawn in styles.css.
export function GlassButton({ size, label, onClick, children }: { size: 32 | 40; label: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="glass-button" style={{ width: size, height: size }} aria-label={label} onClick={onClick}><span className="touch-target" />{children}</button>;
}
