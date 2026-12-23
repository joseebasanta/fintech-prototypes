// Card geometry in CSS px, taken from the Figma cards. Positions are relative to the closed
// grid's top-left corner; the open layout is taller and grows evenly above and below it.
export const stage = { width: 305, height: 217.5 };

export type CardSize = 'grid' | 'open' | 'small';
type Placement = { x: number; y: number; scale: number };
type SizeSpec = {
  width: number; height: number; borderRadius: number;
  icon: { x: number; y: number; width: number; height: number };
  name: Placement; balance: Placement;
  /** Sits after the balance and undoes its scale, so the logos stay 16px. */
  tokens: { x: number; scale: number; opacity: number };
};

// Name and balance are drawn at their grid size and scaled from their top-left corner.
export const sizes: Record<CardSize, SizeSpec> = {
  grid: { width: 146, height: 102, borderRadius: 20, icon: { x: 11, y: 11.5, width: 24, height: 24 }, name: { x: 11, y: 55.5, scale: 1 }, balance: { x: 11, y: 76, scale: 1 }, tokens: { x: 2, scale: 1, opacity: 1 } },
  open: { width: 271, height: 169, borderRadius: 20, icon: { x: 18, y: 19, width: 40, height: 40 }, name: { x: 18, y: 105, scale: 1.25 }, balance: { x: 18, y: 130.6, scale: 1.29 }, tokens: { x: 2.3, scale: 1 / 1.29, opacity: 1 } },
  small: { width: 85, height: 81, borderRadius: 18, icon: { x: 9.5, y: 11.5, width: 24, height: 24 }, name: { x: 9.5, y: 40.6, scale: 0.88 }, balance: { x: 9.5, y: 57.8, scale: 0.865 }, tokens: { x: 2, scale: 1, opacity: 0 } },
};

const gridGap = { x: 13, y: 13.5 };
// Three small cards and two gaps span the open card exactly.
const openGap = 8;
const openOrigin = { x: (stage.width - sizes.open.width) / 2, y: (stage.height - sizes.open.height - openGap - sizes.small.height) / 2 };

// Where card `index` sits. With a card open, the rest line up below it in their original order.
export function place(index: number, openIndex: number | null): { size: CardSize; x: number; y: number } {
  if (openIndex === null) {
    const { width, height } = sizes.grid;
    return { size: 'grid', x: (index % 2) * (width + gridGap.x), y: Math.floor(index / 2) * (height + gridGap.y) };
  }
  if (index === openIndex) return { size: 'open', ...openOrigin };
  const slot = index < openIndex ? index : index - 1;
  return { size: 'small', x: openOrigin.x + slot * (sizes.small.width + openGap), y: openOrigin.y + sizes.open.height + openGap };
}
