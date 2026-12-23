// Shapes of the glass icons on a 32px box. Everything is a path, so the same data draws the
// React icons and the Figma components.
export type GlassIconName = 'savings-jar' | 'vault' | 'credit-card' | 'cash' | 'savings' | 'postage-stamp';
type Line = [x1: number, y1: number, x2: number, y2: number];
/** A saturated solid. `width` makes it a rounded 2px-style stroke instead of a fill; `shade` is its gradient, light to dark. */
export type Solid = { name: string; d: string; shade: Line; width?: number };
/** A white detail, filled unless it has a `width`. */
export type Detail = { name: string; d: string; width?: number };
export type GlassIconShape = {
  behind: Solid[];
  glass: { d: string; top: number; bottom: number };
  /** How strongly the first `behind` shape glows through the glass. 0 for none. */
  glow: number;
  above?: Solid[];
  /** Faint white panels over the glass. */
  frost?: Detail[];
  details: Detail[];
};

const round = (n: number) => +n.toFixed(2);
function rect(x: number, y: number, w: number, h: number, r: number, bottom = r) {
  const arc = (radius: number, dx: number, dy: number) => radius ? `a${radius} ${radius} 0 0 1 ${dx} ${dy}` : '';
  return `M${round(x + r)} ${y}H${round(x + w - r)}${arc(r, r, r)}V${round(y + h - bottom)}${arc(bottom, -bottom, bottom)}H${round(x + bottom)}${arc(bottom, -bottom, -bottom)}V${round(y + r)}${arc(r, r, -r)}Z`;
}
const circle = (cx: number, cy: number, r: number) => `M${round(cx - r)} ${cy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;

// A rectangle with evenly spaced round bites along every side.
function perforated(x: number, y: number, w: number, h: number, across: number, down: number, bite: number) {
  const corner = bite;
  const side = (length: number, count: number, dx: number, dy: number) => {
    const pitch = length / count, tooth = pitch - 2 * bite;
    const step = (n: number) => `l${round(dx * n)} ${round(dy * n)}`;
    const cut = `a${bite} ${bite} 0 0 0 ${round(dx * 2 * bite)} ${round(dy * 2 * bite)}`;
    const end = step((pitch - 2 * bite) / 2 + bite - corner);
    return end + Array.from({ length: count - 1 }, (_, i) => cut + (i < count - 2 ? step(tooth) : '')).join('') + end;
  };
  const turn = (dx: number, dy: number) => `a${corner} ${corner} 0 0 1 ${dx * corner} ${dy * corner}`;
  return `M${round(x + corner)} ${y}${side(w, across, 1, 0)}${turn(1, 1)}${side(h, down, 0, 1)}${turn(-1, 1)}${side(w, across, -1, 0)}${turn(-1, -1)}${side(h, down, 0, -1)}${turn(1, -1)}Z`;
}

export const glassIcons: Record<GlassIconName, GlassIconShape> = {
  'savings-jar': {
    // Starts right of the lid's opening, so the opening stays clear.
    behind: [{ name: 'Back jar', d: 'M14 8.3H22.8V4.8H25.7V6.3C27.8 7.4 29 9.3 29 11.6V17.8A3.4 3.4 0 0 1 25.6 21.2H14Z', shade: [19, 5, 28, 21] }],
    glass: { d: 'M7.6 6.8H21.7V9.6C24.7 10.8 26.6 13.4 26.6 16.6V25.8A4.4 4.4 0 0 1 22.2 30.2H7.4A4.4 4.4 0 0 1 3 25.8V16.6C3 13.4 4.7 10.8 7.6 9.6Z', top: 8.3, bottom: 30.2 }, glow: 0.8,
    above: [{ name: 'Lid', d: rect(6.2, 2.7, 17.2, 4.6, 1.9), width: 2, shade: [13, 1, 16, 9] }],
    details: [{ name: 'Dollar', width: 2, d: 'M17 18C16.6 16.9 15.8 16.3 14.8 16.3C13.4 16.3 12.6 17.2 12.6 18.2C12.6 21 17 19.6 17 22.3C17 23.6 16 24.4 14.8 24.4C13.6 24.4 12.8 23.8 12.5 22.7M14.8 14.8V16.3M14.8 24.4V25.8' }],
  },
  vault: {
    behind: [{ name: 'Back safe', d: rect(11.3, 1, 20, 17.5, 3.6), shade: [14, 1, 28, 18] }, { name: 'Legs', d: 'M6.6 27V30.6M22.5 27V30.6', width: 2, shade: [0, 27, 0, 31.5] }],
    glass: { d: rect(0.5, 3.5, 28.3, 24.6, 4.6), top: 3.5, bottom: 28.1 }, glow: 0.75,
    frost: [{ name: 'Door', d: rect(4.5, 7.7, 20.3, 16.2, 2.8), width: 2 }],
    details: [{ name: 'Dial', d: circle(12.5, 15.8, 4.3), width: 2 }, { name: 'Hub', d: circle(12.5, 15.8, 1.4) }, { name: 'Handle', d: 'M20.5 13V18.6', width: 2 }],
  },
  'credit-card': {
    behind: [{ name: 'Back card', d: rect(11.1, 4.6, 20.3, 14.5, 3.2), shade: [14, 4, 28, 20] }],
    glass: { d: rect(0.5, 7, 28.6, 20.4, 4), top: 7, bottom: 27.4 }, glow: 0.75,
    details: [{ name: 'Chip', d: rect(5.1, 11.8, 6.5, 5.1, 1.7), width: 2 }, { name: 'Number', d: 'M5.1 21.9H13.9', width: 2 }, { name: 'Contactless', d: 'M20.8 12.1C22.3 13.4 22.3 15.3 20.8 16.6M23.6 10.2C26.2 12.6 26.2 16.2 23.6 18.5', width: 2 }],
  },
  cash: {
    behind: [{ name: 'Stack', d: rect(1, 4.2, 30, 23.6, 4.4), shade: [12, 2, 17, 27] }],
    glass: { d: rect(1.95, 5.1, 28.1, 14.1, 3.6, 0), top: 5.1, bottom: 26 }, glow: 0.45,
    frost: [{ name: 'Strip', d: rect(2.9, 20.4, 26.2, 2, 0) }],
    details: [{ name: 'Coin', d: circle(16, 12.1, 3.55), width: 2 }, { name: 'Left dot', d: circle(7.6, 12.1, 1.4) }, { name: 'Right dot', d: circle(24.4, 12.1, 1.4) }],
  },
  savings: {
    behind: [{ name: 'Tail', d: 'M2.1 8.3C2.2 10.4 3 11.9 4.6 13', width: 2, shade: [0, 7, 1, 13] }],
    glass: { d: 'M16 5.4C22.6 5.4 27.4 9 28.5 14.6H28.9A2.1 2.1 0 0 1 31 16.7V18.4A2.1 2.1 0 0 1 28.9 20.5H28.4C27.6 23.5 25.9 26.6 24 29.2C23.7 29.7 23.3 29.9 22.8 29.9H21A1.5 1.5 0 0 1 19.5 28.4V26.1C17.2 26.6 14.8 26.6 12.5 26.1V28.4A1.5 1.5 0 0 1 11 29.9H9.8C9.2 29.9 8.8 29.7 8.5 29.2C5.2 25 3.1 20.3 3.1 16.1C3.1 9.9 9 5.4 16 5.4Z', top: 5.4, bottom: 29.9 }, glow: 0,
    above: [{ name: 'Ear', d: 'M18.3 5.6L21.2 3.7C22.8 2.7 24.3 3.4 24.3 5.1V7.7', width: 2, shade: [19, 3, 21, 9] }],
    details: [{ name: 'Slot', d: 'M14.1 9.9H17.8', width: 2 }, { name: 'Eye', d: circle(23, 14, 1.4) }],
  },
  'postage-stamp': {
    behind: [{ name: 'Back stamp', d: perforated(11.7, 0.8, 18.4, 20, 7, 7, 0.72), shade: [14, 1, 28, 20] }],
    glass: { d: perforated(2, 3.4, 25.5, 27.8, 6, 7, 1.12), top: 3.4, bottom: 31.2 }, glow: 0.75,
    frost: [{ name: 'Mount', d: rect(6.5, 8.1, 16.6, 18.3, 2) }],
    details: [{ name: 'Sky', d: 'M8.5 10H21V19.8L18.6 17.4Q17.9 16.8 17.3 17.4L15.7 19L13.2 16.3Q12.5 15.6 11.8 16.3L8.5 19.8Z' }, { name: 'Mountains', d: 'M12.5 18.6L15 21.2Q15.7 21.8 16.4 21.2L17.9 19.9L20.8 22.9Q21.5 24.4 20.2 24.4H9.3Q8 24.4 8.7 22.9Z' }],
  },
};
