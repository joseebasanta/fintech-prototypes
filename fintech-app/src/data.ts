// Preserve the current Figma copy and amounts. These are editable display data.
export const wallet = { initials: 'JB', balance: '$14,480', cents: '.00', currency: 'USD' };
export const pots = [
  { id: 'every-day', name: 'Every day', balance: '$600.42' },
  { id: 'savings', name: 'Savings', balance: '$4,402.38', apy: '+6.00% APY' },
  { id: 'yield', name: 'Yield', balance: '$8,342.81', apy: '+6.00% APY' },
];
// Jar avatars: Every Day is the user's own jar (their initials); the others show
// the jar glyph in their own tone. Names differ in case between home and the sheet.
export type JarTone = 'gray' | 'purple' | 'yellow';
const jarAvatars: Record<string, { tone: JarTone; initials?: string }> = {
  'every day': { tone: 'gray', initials: wallet.initials },
  savings: { tone: 'purple' },
  yield: { tone: 'yellow' },
};
export function jarAvatar(name: string) { return jarAvatars[name.trim().toLowerCase()] ?? { tone: 'gray' as JarTone }; }
export const exchange = {
  title: 'Confirm convertion of USDC to USDT',
  from: '$99.52',
  to: '$100.34',
  fees: '$0.22', rate: '0.9988', account: 'Every day',
  // Success sheet (5858:12544) when the review was opened without a conversion.
  paid: '$100 USDT', received: '$99.21 USDT',
};
// Convert, step 1: source account not chosen yet. Amounts are the Figma placeholders.
export const convertForm = {
  sourceLabel: 'Jar', sourcePlaceholder: 'Choose Asset',
  amountPlaceholder: '$100.00',
  targetLabel: 'Convert to',
  lines: [
    { icon: 'subtract', value: '$0.50', label: 'Conversion fee', link: 'fee', info: '' },
    { icon: 'equal', value: '$99.95', label: 'Total amount to convert', link: '', info: '' },
    { icon: 'multiply', value: '0.9988', label: 'Live exchange rate', link: 'all', info: '' },
  ],
} as const;
// Convert, step 1 modal: assets the user can convert from, grouped by account.
type TokenIcon = 'usdc40' | 'usdt40' | 'pyusd40' | 'eurc40' | 'dai40';
export type SourceAccount = { account: string; assets: { id: string; name: string; ticker: string; icon: TokenIcon; balance: string }[] };
export type SourceAsset = SourceAccount['assets'][number] & { account: string };
const demoAccounts: SourceAccount[] = [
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
];

// break-ui fixtures, dev only: ?data=worst | empty | one swaps the data the screens read.
// "worst" is realistic production data: a zero balance, a long joint-account name, a
// seven-figure balance, and an account holding six assets.
const worstAccounts: SourceAccount[] = [
  { account: 'Everyday spending', assets: [{ id: 'w-everyday-usdc', name: 'USDC', ticker: 'USDC', icon: 'usdc40', balance: '$0.00' }] },
  { account: 'Emergency fund – joint with Bartholomew', assets: [
    { id: 'w-joint-usdt', name: 'Tether', ticker: 'USDT', icon: 'usdt40', balance: '$1,284,567.89' },
    { id: 'w-joint-pyusd', name: 'PayPal USD', ticker: 'PYUSD', icon: 'pyusd40', balance: '$12.40' },
  ] },
  { account: 'Yield', assets: [
    { id: 'w-yield-eurc', name: 'EURC', ticker: 'EURC', icon: 'eurc40', balance: '€3,000.38' },
    { id: 'w-yield-dai', name: 'Dai Stablecoin', ticker: 'DAI', icon: 'dai40', balance: '$48,210.07' },
    { id: 'w-yield-usdc', name: 'USDC', ticker: 'USDC', icon: 'usdc40', balance: '$100.23' },
    { id: 'w-yield-usdt', name: 'Tether', ticker: 'USDT', icon: 'usdt40', balance: '$7.50' },
    { id: 'w-yield-pyusd', name: 'PayPal USD', ticker: 'PYUSD', icon: 'pyusd40', balance: '$1,120.29' },
    { id: 'w-yield-eurc-2', name: 'EURC', ticker: 'EURC', icon: 'eurc40', balance: '€0.07' },
  ] },
];
export const dataModes = ['demo', 'worst', 'empty', 'one'] as const;
export type DataMode = (typeof dataModes)[number];
const requested = new URLSearchParams(location.search).get('data');
export const dataMode: DataMode = import.meta.env.DEV && dataModes.includes(requested as DataMode) ? requested as DataMode : 'demo';
const oneAccount: SourceAccount[] = [{ account: 'Every Day', assets: [{ id: 'one-usdc', name: 'USDC', ticker: 'USDC', icon: 'usdc40', balance: '$520.83' }] }];
const fixtures: Record<DataMode, SourceAccount[]> = { demo: demoAccounts, worst: worstAccounts, empty: [], one: oneAccount };
export const sourceAccounts = fixtures[dataMode];
// Convert, destination modal (5826:32220): tokens the user can convert to. USDT is the card's default and is listed first
// (not in the Figma frame; added so the user can pick it back).
export type Token = { id: string; name: string; ticker: string; symbol: '$' | '€'; icon: 'tetherUsdt' | 'usdt40' | 'usdc40' | 'pyusd40' | 'eurc40' | 'dai40' };
export const defaultTarget: Token = { id: 'usdt', name: 'Tether', ticker: 'USDT', symbol: '$', icon: 'tetherUsdt' };
const demoTokens: Token[] = [
  { id: 'usdt', name: 'Tether', ticker: 'USDT', symbol: '$', icon: 'usdt40' },
  { id: 'usdc', name: 'USDC', ticker: 'USDC', symbol: '$', icon: 'usdc40' },
  { id: 'pyusd', name: 'PayPal USD', ticker: 'PYUSD', symbol: '$', icon: 'pyusd40' },
  { id: 'eurc', name: 'EURC', ticker: 'EURC', symbol: '€', icon: 'eurc40' },
  { id: 'dai', name: 'DAI', ticker: 'DAI', symbol: '$', icon: 'dai40' },
];
// Worst case adds a token the backend could list before the app knows its price or icon.
export const destinationTokens: Token[] = dataMode === 'worst'
  ? [...demoTokens, { id: 'usdg', name: 'Global Dollar (Paxos)', ticker: 'USDG', symbol: '$', icon: 'usdc40' }]
  : dataMode === 'empty' ? [] : demoTokens;
// Example pricing for the live calculation (not market data). The fee line is 0.5% of the amount.
// The "Fees breakdown" sheet uses the frame's own figures ($0.22 + $0.22 = $0.44 on $100), scaled
// to the amount, so it does not add up to the fee line, as in Figma. Each token has a USD price,
// and the rate is source price ÷ target price (USDT → USDC = 0.9988).
export const conversionPricing = {
  feeRate: 0.005,
  feeParts: [{ label: 'Conversion fee', rate: 0.0022 }, { label: 'Exchange provider fee', rate: 0.0022 }],
  usdPrice: { USDC: 1, USDT: 0.9988, PYUSD: 0.9997, EURC: 1.0842, DAI: 0.9999 } as Record<string, number>,
};
// Exchange rate sheet (5858:12543). The history keeps the frame's curve; its y-axis labels are the
// frame's values scaled so the last one ("Today") is the live rate (the frame's ends at 0.9988).
export const rateHistory = {
  reference: { text: '1 USDT = 0.9997 USDC', from: 'USDC', to: 'USDT' },
  baseRate: 0.9988,
  labels: [1.04418, 1.03318, 1.02518, 1.01618, 1.0018, 0.9988],
  dates: ['5 Apr', '15 Apr', '25 Apr', 'Today'],
};
export const designLinks = {
  home: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26052',
  convert: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-26946',
  convertSheet: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-30877',
  convertToModal: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32220',
  exchangeRate: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5827-34625',
  conversionSuccessful: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32996',
  feesBreakdown: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32898',
  confirmation: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-28761',
};
