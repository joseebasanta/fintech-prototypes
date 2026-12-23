import { useId } from 'react';
import type { Tone } from '../data';
import { glassIcons } from './geometry';
import type { Detail, GlassIconName, Solid } from './geometry';
import { glassTones } from './tones';

const line = (width: number, stroke: string) => ({ fill: 'none', stroke, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' } as const);

export function GlassIcon({ name, tone, size }: { name: GlassIconName; tone: Tone; size?: number }) {
  // Gradients and filters are looked up by id, so each icon on the page needs its own.
  const id = useId().replace(/[^\w-]/g, '');
  const ref = (part: string) => `url(#${id}-${part})`;
  const { behind, glass, glow, above = [], frost = [], details } = glassIcons[name];
  const color = glassTones[tone];
  const solids = [...behind, ...above];
  const solid = (part: Solid) => {
    const paint = ref(`solid${solids.indexOf(part)}`);
    return <path key={part.name} d={part.d} {...(part.width ? line(part.width, paint) : { fill: paint })} />;
  };
  const detail = (part: Detail, paint: string) => <path key={part.name} d={part.d} {...(part.width ? line(part.width, paint) : { fill: paint })} />;
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <defs>
      {solids.map(({ name: part, shade: [x1, y1, x2, y2] }, i) => <linearGradient key={part} id={`${id}-solid${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
        <stop stopColor={color.solid[0]} /><stop offset={1} stopColor={color.solid[1]} />
      </linearGradient>)}
      <linearGradient id={`${id}-glass`} gradientUnits="userSpaceOnUse" x1={6} y1={glass.top} x2={16} y2={glass.bottom}><stop stopColor={color.glass[0]} /><stop offset={1} stopColor={color.glass[1]} /></linearGradient>
      <linearGradient id={`${id}-rim`} gradientUnits="userSpaceOnUse" x1={0} y1={glass.top} x2={0} y2={glass.bottom}>
        <stop stopColor="white" /><stop offset={0.45} stopColor="white" stopOpacity={0.3} /><stop offset={0.6} stopColor={color.edge} stopOpacity={0.15} /><stop offset={1} stopColor={color.edge} />
      </linearGradient>
      <linearGradient id={`${id}-detail`} gradientUnits="userSpaceOnUse" x1={0} y1={glass.top} x2={0} y2={glass.bottom}><stop stopColor="white" /><stop offset={1} stopColor="white" stopOpacity={0.82} /></linearGradient>
      <clipPath id={`${id}-clip`}><path d={glass.d} /></clipPath>
      <filter id={`${id}-blur`} x={-8} y={-8} width={48} height={48} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={2.2} /></filter>
      <filter id={`${id}-shadow`} x={0} y={0} width={32} height={34} filterUnits="userSpaceOnUse"><feDropShadow dx={0} dy={0.6} stdDeviation={0.6} floodColor={color.solid[1]} floodOpacity={0.5} /></filter>
    </defs>
    {behind.map(solid)}
    <path d={glass.d} fill={ref('glass')} />
    <g clipPath={ref('clip')}>
      {glow > 0 && <path d={behind[0].d} fill={ref('solid0')} opacity={glow} filter={ref('blur')} />}
      {/* Drawn at twice the width: the clip keeps the inner half. */}
      <path d={glass.d} stroke={ref('rim')} strokeWidth={1.5} />
    </g>
    {frost.length > 0 && <g opacity={0.3}>{frost.map(part => detail(part, 'white'))}</g>}
    {above.map(solid)}
    <g filter={ref('shadow')}>{details.map(part => detail(part, ref('detail')))}</g>
  </svg>;
}
