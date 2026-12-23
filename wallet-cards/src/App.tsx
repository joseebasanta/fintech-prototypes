import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { wallets } from './data';
import { stage } from './layout';
import WalletCard from './WalletCard';

export default function App() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpenIndex(null); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  // With reduced motion the cards jump to their new place and only the content fades.
  return <MotionConfig reducedMotion="user">
    <main className="page"><h1 className="visually-hidden">Wallets</h1>
      <div className="stage" style={stage}>{wallets.map((wallet, index) => <WalletCard key={wallet.id} wallet={wallet} index={index} openIndex={openIndex}
        onToggle={() => setOpenIndex(current => current === index ? null : index)} />)}</div>
    </main>
  </MotionConfig>;
}
