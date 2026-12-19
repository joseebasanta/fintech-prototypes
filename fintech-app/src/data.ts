// Preserve the current Figma copy and amounts. These are editable display data.
export const wallet = { initials: 'JB', balance: '$14,480', cents: '.00', currency: 'USD' };
export const pots = [
  { id: 'every-day', name: 'Every day', balance: '$600.42', avatar: true },
  { id: 'savings', name: 'Savings', balance: '$4,402.38', apy: '+6.00% APY' },
  { id: 'yield', name: 'Yield', balance: '$8,342.81', apy: '+6.00% APY' },
];
export const exchange = {
  title: 'Confirm convertion of USDC to USDT',
  fromLabel: 'Convert USDC', from: '$99.52',
  toLabel: 'Recive USDT', to: '$100.34',
  fees: '$0.22', rate: '0.9988', account: 'Every day',
};
// Convert, step 1: source account not chosen yet. Amounts are the Figma placeholders.
export const convertForm = {
  sourceLabel: 'Account', sourcePlaceholder: 'Choose Asset',
  amountPlaceholder: '$100.00',
  targetLabel: 'Convert to',
  lines: [
    { icon: 'subtract', value: '$0.50', label: 'Conversion fee', link: 'fee', info: '' },
    { icon: 'equal', value: '$99.95', label: 'Total amount to convert', link: '', info: '' },
    { icon: 'multiply', value: '0.9988', label: 'Live exchange rate', link: 'all', info: 'Live exchange rate details will be added when their design is ready.' },
  ],
} as const;
// Convert, step 1 modal: assets the user can convert from, grouped by account.
export const sourceAccounts = [
  { account: 'Every Day', assets: [{ id: 'everyday-usdc', name: 'USDC', ticker: 'USDC', icon: 'usdc40', balance: '$520.83' }] },
  { account: 'Savings', assets: [
    { id: 'savings-usdt', name: 'Tether', ticker: 'USDT', icon: 'usdt40', balance: '$1,000.01' },
    { id: 'savings-usdc', name: 'USDC', ticker: 'USDC', icon: 'usdc40', balance: '$750.00' },
  ] },
  { account: 'Yield', assets: [
    { id: 'yield-pyusd', name: 'PayPal USD', ticker: 'PYUSD', icon: 'pyusd40', balance: '$1,120.29' },
    { id: 'yield-eurc', name: 'EURC', ticker: 'EURC', icon: 'eurc40', balance: '€3,000.38' },
    { id: 'yield-usdc', name: 'USDC', ticker: 'USDC', icon: 'usdc40', balance: '$100.23' },
  ] },
] as const;
export type SourceAsset = (typeof sourceAccounts)[number]['assets'][number] & { account: string };
// Convert, destination modal (5826:32220): tokens the user can convert to. USDT is the card's default.
export type Token = { id: string; name: string; ticker: string; symbol: '$' | '€'; icon: 'tetherUsdt' | 'usdc40' | 'pyusd40' | 'eurc40' | 'dai40' };
export const defaultTarget: Token = { id: 'usdt', name: 'Tether', ticker: 'USDT', symbol: '$', icon: 'tetherUsdt' };
export const destinationTokens: Token[] = [
  { id: 'usdc', name: 'USDC', ticker: 'USDC', symbol: '$', icon: 'usdc40' },
  { id: 'pyusd', name: 'PayPal USD', ticker: 'PYUSD', symbol: '$', icon: 'pyusd40' },
  { id: 'eurc', name: 'EURC', ticker: 'EURC', symbol: '€', icon: 'eurc40' },
  { id: 'dai', name: 'DAI', ticker: 'DAI', symbol: '$', icon: 'dai40' },
];
// Example pricing for the live calculation (not market data). The fee line is 0.5% of the amount.
// The "Fees breakdown" sheet uses the frame's own figures ($0.22 + $0.22 = $0.44 on $100), scaled
// to the amount, so it does not add up to the fee line, as in Figma. Each token has a USD price,
// and the rate is source price ÷ target price (USDT → USDC = 0.9988).
export const conversionPricing = {
  feeRate: 0.005,
  feeParts: [{ label: 'Conversion fee', rate: 0.0022 }, { label: 'Exchange provider fee', rate: 0.0022 }],
  usdPrice: { USDC: 1, USDT: 0.9988, PYUSD: 0.9997, EURC: 1.0842, DAI: 0.9999 } as Record<string, number>,
};
export const designLinks = {
  home: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26052',
  convert: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-26946',
  convertSheet: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-30877',
  convertToModal: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32220',
  feesBreakdown: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32898',
  confirmation: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26118',
};
