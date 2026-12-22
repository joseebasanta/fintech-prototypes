// Example values from the Figma frame (node 5909:23681), kept apart from the presentation.
export const designLink = 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5909-23681';

// Amounts are whole cents so sums never drift.
export const startingBalanceCents = 24054; // $240.54
export const apy = 0.04; // "Earning 4.00%"
export const presetAmounts = [5, 10, 20, 50, 100]; // dollars; the sixth tile is "Custom"
export const defaultPreset = 5;
// Custom entry: digits arrive as cents (1, 2, 5, 0 → $12.50); 7 digits keeps it under $100,000.
export const maxCustomDigits = 7;

// Growth projection: years shown on the chart, the year picked at first, and the quick-pick chips.
export const projectionYears = 30;
export const defaultProjectionYears = 10;
export const projectionYearChips = [1, 5, 10, 20, 30];
