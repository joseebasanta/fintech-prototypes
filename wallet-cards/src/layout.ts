// Card geometry in CSS px, measured from the reference recording (which is at 2x).
// Positions are relative to the closed grid's top-left corner; the open layout is
// taller and grows evenly above and below it.
export const stage = { width: 285, height: 217 };

export type CardSize = 'grid' | 'open' | 'small';
type Placement = { x: number; y: number; scale: number };
type SizeSpec = { width: number; height: number; borderRadius: number; icon: Placement; name: Placement; balance: Placement };

// Icon, name and balance are drawn at their grid size and scaled from their top-left corner.
export const sizes: Record<CardSize, SizeSpec> = {
  grid: { width: 136, height: 102, borderRadius: 20, icon: { x: 11.5, y: 11.5, scale: 1 }, name: { x: 10.5, y: 55.5, scale: 1 }, balance: { x: 10.5, y: 76, scale: 1 } },
  open: { width: 271, height: 169, borderRadius: 20, icon: { x: 18.5, y: 19, scale: 1.4 }, name: { x: 17.5, y: 106, scale: 1.25 }, balance: { x: 17.5, y: 131, scale: 1.29 } },
  small: { width: 81, height: 81, borderRadius: 18, icon: { x: 11, y: 11.5, scale: 0.8 }, name: { x: 10.5, y: 41, scale: 0.88 }, balance: { x: 10.5, y: 58, scale: 0.865 } },
};

const gap = 14;
const openOrigin = { x: 7, y: -23.5 };

// Where card `index` sits. With a card open, the rest line up below it in their original order.
export function place(index: number, openIndex: number | null): { size: CardSize; x: number; y: number } {
  if (openIndex === null) {
    const { width, height } = sizes.grid;
    return { size: 'grid', x: (index % 2) * (width + gap - 1), y: Math.floor(index / 2) * (height + gap - 0.5) };
  }
  if (index === openIndex) return { size: 'open', ...openOrigin };
  const slot = index < openIndex ? index : index - 1;
  return { size: 'small', x: openOrigin.x + slot * (sizes.small.width + gap), y: openOrigin.y + sizes.open.height + gap };
}
