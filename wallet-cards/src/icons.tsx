// Redrawn from the recording on the 31.3px box the icons occupy in a grid card.
// `var(--card)` cuts details out in the card's own colour.
export type IconName = 'sparkles' | 'percent' | 'cloud' | 'receipt';

// Four-point star; the round stroke softens its tips.
function Star({ x, y, r }: { x: number; y: number; r: number }) {
  const tip = r * 0.88, waist = tip * 0.17;
  return <path transform={`translate(${x} ${y})`} strokeWidth={r * 0.24} stroke="white" strokeLinejoin="round"
    d={`M0 ${-tip}Q${waist} ${-waist} ${tip} 0Q${waist} ${waist} 0 ${tip}Q${-waist} ${waist} ${-tip} 0Q${-waist} ${-waist} 0 ${-tip}Z`} />;
}

// Badge with eight shallow lobes.
const badge = Array.from({ length: 96 }, (_, step) => {
  const angle = (step / 96) * Math.PI * 2;
  const radius = 15.05 + 0.55 * Math.cos(angle * 8);
  return `${step ? 'L' : 'M'}${(15.65 + radius * Math.cos(angle)).toFixed(2)} ${(15.65 + radius * Math.sin(angle)).toFixed(2)}`;
}).join('') + 'Z';

const glyphs = {
  sparkles: <><Star x={19.8} y={11.5} r={11.4} /><Star x={7.8} y={23.5} r={7.8} /></>,
  percent: <><path d={badge} /><path d="M10 21.3 21.3 10" stroke="var(--card)" strokeWidth={2.5} strokeLinecap="round" /><g fill="var(--card)"><circle cx={11.4} cy={11.4} r={2.15} /><circle cx={19.9} cy={19.9} r={2.15} /></g></>,
  cloud: <path d="M7.75 26.8a7.75 7.75 0 0 1-1.3-15.4 9.8 9.8 0 0 1 18.4 0 7.75 7.75 0 0 1-1.3 15.4Z" />,
  receipt: <><path d="M2.8 7.2a5.9 5.9 0 0 1 5.9-5.9h13.8a5.9 5.9 0 0 1 5.9 5.9v21.6q0 1.3-1.1.6l-3.1-2.2q-.6-.4-1.2 0l-3 2.2q-.6.4-1.2 0l-2.6-2.2q-.6-.4-1.2 0l-2.6 2.2q-.6.4-1.2 0l-3-2.2q-.6-.4-1.2 0l-3.1 2.2q-1.1.7-1.1-.6Z" /><path d="m11.1 13.3 3.4 3.4 6.4-7" fill="none" stroke="var(--card)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></>,
} satisfies Record<IconName, React.ReactNode>;

export function WalletIcon({ name }: { name: IconName }) {
  return <svg width={31.3} height={31.3} viewBox="0 0 31.3 31.3" fill="white" aria-hidden="true">{glyphs[name]}</svg>;
}
export function DotsIcon() {
  return <svg width={20.5} height={20.5} viewBox="0 0 20.5 20.5" fill="white" aria-hidden="true"><circle cx={5.1} cy={10.25} r={1.75} /><circle cx={10.25} cy={10.25} r={1.75} /><circle cx={15.4} cy={10.25} r={1.75} /></svg>;
}
export function CopyIcon({ done }: { done: boolean }) {
  return <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {done ? <path d="m2.5 8.5 3.7 3.7 7.3-8" /> : <><rect x={5.4} y={5.4} width={9.7} height={9.7} rx={2} /><path d="M3 10.6A2 2 0 0 1 .9 8.6V2.9a2 2 0 0 1 2-2h5.7a2 2 0 0 1 2 2" /></>}
  </svg>;
}
