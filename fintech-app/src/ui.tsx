import type { CSSProperties, ReactNode } from 'react';
import { jarAvatar } from './data';

export const assets = {
  flag: '21c9f.svg', activityUsdc: '46661.svg', activityUsdt: 'e9e8f.svg',
  background: '17185.png', avatar: 'aef70.png', avatarOverlay: '05aff.png',
  more: 'fb1b5.svg', pot: '4c49c.svg', addPot: 'dcb4a.svg', home: 'ee99a.svg',
  cards: '67c42.svg', exchange: 'acf59.svg', activity: '21e04.svg', apple: 'b1a50.svg',
  added: '4a80a.svg', blueReflection: '94570.svg', yellowReflection: '3d166.svg',
  stroke1Glow: '2b4fb.svg', stroke1Ribbon: '9d637.svg', stroke1Specular: 'bd475.svg',
  stroke2Glow: '91a66.svg', stroke2Ribbon: '0c5ea.svg', stroke2Specular: '44403.svg',
  cardMoney: 'd8e78.svg', chevron: '774a4.svg', send: '01906.svg', receive: 'a0866.svg',
  deposit: '1682f.svg', convert: '062af.svg', bell: 'd855c.svg',
  signal: 'b5676.svg', wifi: 'c8942.svg', battery: '6e97f.svg',
  usdt: '732d0.svg', usdc: '34248.svg', back: '43548.svg',
  smallUsdc: '230c6.svg', smallUsdt: '4d78d.svg',
  // Convert, step 1 (node 5817:26946)
  addLine: '64259.svg', divider: '11c02.svg',
  feeSubtract: 'b6ac6.svg', feeEqual: 'd34a1.svg', feeMultiply: '64c50.svg',
  tetherUsdt: 'eff80.svg',
  // Convert, step 1 modal (node 5826:30877)
  // Convert, destination modal (node 5826:32220)
  dai40: '0396f.png', search: '24ab7.svg', modalDivider: '66618.svg', tokenDivider: '55181.svg',
  keyboardEmoji: 'ca8b5.svg', keyboardMic: '4c9ca.svg',
  closeLarge: 'ba507.svg', feeDivider: 'b0558.svg', sheetDivider: 'f9910.svg', listDivider: '5152c.svg',
  // Convert, exchange rate sheet (node 5858:12543)
  rateUsdc: '01160.svg', rateUsdt: '4e64b.svg', rateDivider: '93331.svg', rateGrid: '31a60.svg', rateLine: '3ca35.svg', rateDot: '9ef6e.svg',
  // Convert, conversion successful (node 5858:12544)
  successCheck: '5735c.svg',
  user6: '76839.svg', usdc40: '2f31a.svg', usdt40: 'b9adf.svg', pyusd40: 'cd4c3.png', eurc40: '56e3f.png',
} as const;
export type Asset = keyof typeof assets;
export function AssetImage({ name, width = 24, height = width, className = '' }: { name: Asset; width?: number; height?: number; className?: string }) {
  return <img className={`asset ${className}`} src={`./assets/${assets[name]}`} alt="" width={width} height={height} draggable={false} />;
}
export function Background() {
  return <div className="screen-background" aria-hidden="true"><AssetImage name="background" className="background-art" width={960} height={1457} /></div>;
}
export function StatusBar() {
  return <div className="status-bar" aria-hidden="true"><span>9:41</span><div className="status-levels"><AssetImage name="signal" width={19.2} height={12.226} /><AssetImage name="wifi" width={17.142} height={12.328} /><AssetImage name="battery" width={27.328} height={13} /></div></div>;
}
export function HomeIndicator() { return <div className="home-indicator" aria-hidden="true" />; }

// Reuses the local CSS glass approach from the existing prototype. The Figma
// Code Connect snippet supplies this name without a component import.
export function LiquidGlassRegularSmall({ children }: { children: ReactNode }) { return <div className="liquid-glass">{children}</div>; }

export function EdgeBlur() { return <div className="edge-blur" aria-hidden="true"><div className="edge-progressive" /><div className="edge-middle" /><div className="edge-deep" /><div className="edge-soft" /></div>; }
export function Avatar({ size }: { size: number }) {
  return <span className="avatar-image" style={{ width: size, height: size }}><AssetImage name="avatar" width={size} /><AssetImage name="avatarOverlay" width={size} /></span>;
}
// Glossy jar badge (CSS only): tone gradient, lit top rim, tinted glow.
export function JarAvatar({ name, size, className = '' }: { name: string; size: number; className?: string }) {
  const { tone, initials } = jarAvatar(name);
  // The glyph URL goes on the element itself: inline url() resolves against the page,
  // while a url() passed through a CSS variable resolves against the built CSS file.
  const glyph = `url(./assets/${assets.pot})`;
  return <span className={`jar-avatar ${className}`.trim()} data-tone={tone} aria-hidden="true" style={{ '--size': size } as CSSProperties}>
    {initials ? <span className="jar-avatar-initials">{initials}</span> : <span className="jar-avatar-glyph" style={{ maskImage: glyph, WebkitMaskImage: glyph }} />}
  </span>;
}
export function ConversionTokens({ large = false, tokens }: { large?: boolean; tokens?: [Asset, Asset] }) {
  const [from, to] = tokens ?? (large ? ['usdc', 'usdt'] : ['activityUsdc', 'activityUsdt']);
  return large ? <div className="conversion-tokens-large"><AssetImage name={from} width={64} /><AssetImage name={to} width={64} /></div> :
    <span className="conversion-tokens"><AssetImage name={from} width={34} /><span className="activity-usdt"><AssetImage name={to} width={32.64} /></span></span>;
}
