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
  targetLabel: 'Convert to', targetToken: 'USDT',
  lines: [
    { icon: 'subtract', value: '$0.50', label: 'Conversion fee', link: 'fee', info: 'Conversion fee details will be added when their design is ready.' },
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
export const designLinks = {
  home: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26052',
  convert: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-26946',
  convertSheet: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-30877',
  confirmation: 'https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26118',
};
