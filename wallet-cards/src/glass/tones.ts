import type { Tone } from '../data';

/** `solid` runs light to dark; `glass` runs from the lit top-left corner to the bottom right; `edge` closes the rim at the bottom. */
export type GlassTone = { solid: [string, string]; glass: [string, string]; edge: string };
export const glassTones: Record<Tone, GlassTone> = {
  pink: { solid: ['#f392bb', '#c92c6c'], glass: ['#f0d6e3', '#e79dc0'], edge: '#cb5a8e' },
  orange: { solid: ['#f6c074', '#e8742a'], glass: ['#f8ddb0', '#f0a566'], edge: '#d9702c' },
  green: { solid: ['#86de93', '#3f9a4a'], glass: ['#d3ecd8', '#8bd79b'], edge: '#55ab66' },
  blue: { solid: ['#8dbcfb', '#2a64dd'], glass: ['#d6e4fa', '#8fb5f5'], edge: '#4a7fdc' },
};
