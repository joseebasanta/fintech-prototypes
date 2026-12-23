import type { IconName } from './icons';

// Sample wallets, in grid order. The addresses are placeholders, not real accounts.
export type Wallet = { id: string; name: string; balance: string; color: string; icon: IconName; address: string };
export const wallets: Wallet[] = [
  { id: 'jakub', name: 'Jakub', balance: '1.03 ETH', color: '#9342fb', icon: 'sparkles', address: '0x1111111111111111111111111111111111111111' },
  { id: 'savings', name: 'Savings', balance: '25.08 ETH', color: '#161616', icon: 'percent', address: '0x2222222222222222222222222222222222222222' },
  { id: 'rainy-day', name: 'Rainy Day', balance: '0.04 ETH', color: '#00b3c1', icon: 'cloud', address: '0x3333333333333333333333333333333333333333' },
  { id: 'spending', name: 'Spending', balance: '0 ETH', color: '#01a6fc', icon: 'receipt', address: '0x4444444444444444444444444444444444444444' },
];
