// Example values from the Figma frames, kept apart from the presentation: Home (5924:923) and the sheet (5909:23702).
export const designLink = 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5924-923';

// Amounts are whole cents so sums never drift.
export const startingBalanceCents = 24054; // $240.54
export const apy = 0.04; // "Earning 4.00%"
export const presetAmounts = [5, 10, 20, 50, 100]; // dollars; the sixth tile is "Custom"
export const defaultPreset = 5;
// Custom entry: digits arrive as cents (1, 2, 5, 0 → $12.50); 7 digits keeps it under $100,000.
export const maxCustomDigits = 7;

// Future projection: years shown on the chart and the year picked at first.
export const projectionYears = 30;
export const defaultProjectionYears = 10;
