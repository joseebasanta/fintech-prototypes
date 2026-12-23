import type { Token } from './icons';
import type { GlassIconName } from './glass/geometry';

export type Tone = 'pink' | 'orange' | 'green' | 'blue';
// Sample wallets, in grid order. Amounts and addresses are placeholders, not real accounts.
export type Wallet = { id: string; name: string; balance: string; tokens: Token[]; moreTokens?: number; tone: Tone; icon: GlassIconName; address: string };
export const wallets: Wallet[] = [
  { id: 'credit', name: 'Credit', balance: '248.10 USD', tokens: ['usdc', 'usdt'], tone: 'orange', icon: 'credit-card', address: '0x1111111111111111111111111111111111111111' },
  { id: 'savings', name: 'Savings', balance: '1000.43 USD', tokens: ['usdc', 'usdt', 'eurc'], moreTokens: 2, tone: 'pink', icon: 'savings-jar', address: '0x2222222222222222222222222222222222222222' },
  { id: 'yield', name: 'Yield', balance: '512.75 USD', tokens: ['usdc', 'usdt', 'eurc'], tone: 'green', icon: 'vault', address: '0x3333333333333333333333333333333333333333' },
  { id: 'spending', name: 'Spending', balance: '86.20 USD', tokens: ['usdc'], tone: 'blue', icon: 'cash', address: '0x4444444444444444444444444444444444444444' },
];
